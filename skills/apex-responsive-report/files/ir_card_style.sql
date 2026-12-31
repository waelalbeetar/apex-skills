-- On-demand page process IR_CARD_STYLE (ir-cards v2).
-- Returns the caller's own report settings for one region: highlight rules and shown columns. No row data.
-- Set c_auth to the authorization scheme of the page, or to null when the page has none
-- (then only a signed-in session of this application can call it).
declare
  c_auth   constant varchar2(255) := 'MY_PAGE_ACCESS';
  l_region number; l_report number; l_session number; l_cols varchar2(32767);
  procedure empty_ is begin htp.p('{"hl":[],"cols":[]}'); end;
begin
  owa_util.mime_header('application/json', false); owa_util.http_header_close;
  if c_auth is not null and not apex_authorization.is_authorized(c_auth) then empty_; return; end if;

  select region_id into l_region from apex_application_page_regions
   where application_id = :APP_ID and page_id = :APP_PAGE_ID and static_id = apex_application.g_x01;

  -- this is the base (saved) report ...
  l_report := apex_ir.get_last_viewed_report_id(p_page_id => :APP_PAGE_ID, p_region_id => l_region);
  if l_report is null then empty_; return; end if;
  -- ... the user's current settings live in the session copy of it
  select max(report_id) into l_session from apex_application_page_ir_rpt
   where application_id = :APP_ID and page_id = :APP_PAGE_ID and base_report_id = l_report
     and session_id = :APP_SESSION and application_user = :APP_USER;
  l_report := nvl(l_session, l_report);

  select report_columns into l_cols from apex_application_page_ir_rpt
   where application_id = :APP_ID and page_id = :APP_PAGE_ID and report_id = l_report;

  apex_json.initialize_output;                    -- writes straight to the page response
  apex_json.open_object;
  apex_json.open_array('hl');
  for r in (select c.condition_column_name, k.column_type, c.condition_operator, c.condition_expression, c.condition_expression2,
                   c.highlight_row_color, c.highlight_row_font_color, c.highlight_cell_color, c.highlight_cell_font_color
              from apex_application_page_ir_cond c
              left join apex_application_page_ir_col k
                on k.application_id = c.application_id and k.interactive_report_id = c.interactive_report_id
               and k.column_alias = c.condition_column_name
             where c.application_id = :APP_ID and c.report_id = l_report
               and c.condition_type = 'Highlight' and c.condition_enabled = 'Yes'
             order by c.highlight_sequence, c.condition_id) loop
    apex_json.open_object;
    apex_json.write('col', r.condition_column_name);  apex_json.write('type', r.column_type);
    apex_json.write('op',  r.condition_operator);
    apex_json.write('e1',  r.condition_expression);   apex_json.write('e2', r.condition_expression2);
    apex_json.write('rb',  r.highlight_row_color);    apex_json.write('rf', r.highlight_row_font_color);
    apex_json.write('cb',  r.highlight_cell_color);   apex_json.write('cf', r.highlight_cell_font_color);
    apex_json.close_object;
  end loop;
  apex_json.close_array;
  apex_json.open_array('cols');
  for r in (select column_value v from table(apex_string.split(l_cols, ':')) where column_value is not null) loop
    apex_json.write(r.v);
  end loop;
  apex_json.close_array;
  apex_json.close_object;
exception
  when no_data_found then empty_;
end;
