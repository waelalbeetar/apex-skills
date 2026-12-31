-- ai_report_guard v2. Guard for the APEX AI chat requests of one application.
-- A template: adapt the names, compile, then test the refusal before anyone uses it.
-- Put the two procedure names in Shared Components > AI Attributes, in the same save as the AI service.
-- Read the handler record types in the APEX_AI package specification of your APEX version before compiling,
-- and adjust any field name that differs (see SKILL.md, step 4).

create table ai_usage_log (
  id            number generated always as identity primary key,
  used_at       timestamp default systimestamp not null,
  app_user      varchar2(255),
  step          varchar2(10),              -- ASK = first call of a request, STEP = a later call of the same request
  response_type varchar2(100),
  input_tokens  number,
  output_tokens number,
  elapsed_ms    number,
  cost_usd      number,
  error_text    varchar2(4000)
);
create index ai_usage_log_i1 on ai_usage_log (used_at, app_user, step);

create table ai_settings (
  switch_on        varchar2(1) default 'N' not null check (switch_on in ('Y','N')),
  month_budget_usd number not null,
  user_daily_limit number not null,               -- requests (first calls) per user per day
  max_prompt_chars number default 400 not null,   -- a longer request is refused before it costs anything
  usd_per_m_input  number not null,               -- price per million input tokens
  usd_per_m_output number not null                -- price per million output tokens
);
-- one row, switched off. Fill the prices from your provider's current price list: with no price the guard stays closed
insert into ai_settings (switch_on, month_budget_usd, user_daily_limit, max_prompt_chars, usd_per_m_input, usd_per_m_output)
values ('N', 20, 10, 400, 0, 0);
commit;

create or replace package ai_report_guard as
  -- why the assistant is closed now: OFF, NO_PRICE, BUDGET, USER_LIMIT or ERROR. Null means open
  function closed_reason(p_first in boolean default true) return varchar2;
  -- Y or N. Also use it in the conditions of the two report regions (AI on / AI off)
  function allowed_yn(p_first in boolean default true) return varchar2;
  procedure before_send(p_param in apex_ai.t_chat_request_handler_param, p_result in out nocopy apex_ai.t_chat_request_handler_result);
  procedure after_reply(p_param in apex_ai.t_chat_response_handler_param, p_result in out nocopy apex_ai.t_chat_response_handler_result);
end;
/
create or replace package body ai_report_guard as
  g_t0 number;

  -- a text message in the session language (Shared Components > Text Messages), English when it is missing
  function msg_(p_name varchar2, p_default varchar2) return varchar2 is
    l varchar2(4000) := apex_lang.message(p_name);
  begin
    return case when l is null or l = p_name then p_default else l end;
  end;

  function closed_reason(p_first in boolean default true) return varchar2 is
    s ai_settings%rowtype; l_cost number; l_n number;
  begin
    select * into s from ai_settings;
    if s.switch_on <> 'Y' then return 'OFF'; end if;
    if s.usd_per_m_input <= 0 then return 'NO_PRICE'; end if;               -- no price, no budget control
    select nvl(sum(cost_usd), 0) into l_cost from ai_usage_log where used_at >= trunc(sysdate, 'MM');
    if l_cost >= s.month_budget_usd then return 'BUDGET'; end if;
    if p_first then
      select count(*) into l_n from ai_usage_log
       where app_user = v('APP_USER') and step = 'ASK' and used_at >= trunc(sysdate);
      if l_n >= s.user_daily_limit then return 'USER_LIMIT'; end if;
    end if;
    return null;
  exception when others then return 'ERROR';                                 -- any doubt means closed
  end;

  function allowed_yn(p_first in boolean default true) return varchar2 is
  begin
    return case when closed_reason(p_first) is null then 'Y' else 'N' end;
  end;

  procedure before_send(p_param in apex_ai.t_chat_request_handler_param, p_result in out nocopy apex_ai.t_chat_request_handler_result) is
    i pls_integer; l_max number; l_msg varchar2(32767);
  begin
    g_t0 := dbms_utility.get_time;
    -- the first call of a request counts against the user's daily limit; later calls only against the budget
    if allowed_yn(nvl(p_param.invocation, 1) <= 1) <> 'Y' then
      raise_application_error(-20100, msg_('AI_GUARD_CLOSED', 'The assistant is not available now.'));
    end if;
    select max_prompt_chars into l_max from ai_settings;
    i := p_result.request.messages.first;
    while i is not null loop
      if p_result.request.messages(i).chat_role = apex_ai.c_role_user then
        l_msg := p_result.request.messages(i).message;
        if length(l_msg) > l_max then raise_application_error(-20101, msg_('AI_GUARD_TOO_LONG', 'Please write a shorter request.')); end if;
        -- mask e-mail addresses, then long numbers typed in Western, Arabic or Persian digits
        l_msg := regexp_replace(l_msg, '[[:alnum:]._%+-]+@[[:alnum:].-]+\.[[:alpha:]]{2,}', '***');
        l_msg := regexp_replace(l_msg, '[0123456789٠١٢٣٤٥٦٧٨٩۰۱۲۳۴۵۶۷۸۹]{7,}', '***');
        p_result.request.messages(i).message := l_msg;
      end if;
      i := p_result.request.messages.next(i);
    end loop;
  end;

  procedure log_(p_step varchar2, p_type varchar2, p_in number, p_out number, p_ms number, p_err varchar2) is
    pragma autonomous_transaction; s ai_settings%rowtype;
  begin
    select * into s from ai_settings;
    insert into ai_usage_log (app_user, step, response_type, input_tokens, output_tokens, elapsed_ms, cost_usd, error_text)
    values (v('APP_USER'), p_step, p_type, p_in, p_out, p_ms,
            (nvl(p_in, 0) * s.usd_per_m_input + nvl(p_out, 0) * s.usd_per_m_output) / 1e6, substr(p_err, 1, 4000));
    commit;
  end;

  procedure after_reply(p_param in apex_ai.t_chat_response_handler_param, p_result in out nocopy apex_ai.t_chat_response_handler_result) is
  begin
    log_(case when nvl(p_param.invocation, 1) <= 1 then 'ASK' else 'STEP' end,
         p_result.response.type, p_result.response.input_tokens, p_result.response.output_tokens,
         mod(dbms_utility.get_time - g_t0 + power(2, 32), power(2, 32)) * 10,
         case when p_result.response.type = apex_ai.c_response_type_error then nvl(p_result.response.error, 'generic') end);
  end;
end;
/
