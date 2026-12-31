-- Text messages for the guard and the page, in English, Arabic and Turkish.
-- Run once in SQL Commands as the parsing schema. Set the application ID and workspace first.
-- Or create the same names by hand in Shared Components > Text Messages.
declare
  c_app constant number := 100;               -- your application ID
  c_ws  constant varchar2(255) := 'MY_WS';    -- your workspace name
  c_own constant varchar2(255) := 'MY_SCHEMA';-- the parsing schema of the application
  procedure m(p_name varchar2, p_lang varchar2, p_text varchar2) is
  begin
    wwv_flow_imp_shared.create_message(p_id => wwv_flow_id.next_val, p_name => p_name, p_message_language => p_lang, p_message_text => p_text);
  exception when others then null;            -- already there
  end;
begin
  apex_util.set_workspace(c_ws);
  wwv_flow_imp.import_begin(p_version_yyyy_mm_dd => '2026.04.07', p_release => '26.2.2',
    p_default_workspace_id => apex_util.find_security_group_id(c_ws), p_default_application_id => c_app,
    p_default_owner => c_own);
  m('AI_GUARD_CLOSED',   'en', 'The assistant is not available now.');
  m('AI_GUARD_CLOSED',   'ar', 'المساعد غير متاح الآن.');
  m('AI_GUARD_CLOSED',   'tr', 'Asistan şu anda kullanılamıyor.');
  m('AI_GUARD_TOO_LONG', 'en', 'Please write a shorter request.');
  m('AI_GUARD_TOO_LONG', 'ar', 'اكتب طلبًا أقصر من فضلك.');
  m('AI_GUARD_TOO_LONG', 'tr', 'Lütfen daha kısa bir istek yaz.');
  m('AI_SEARCH_NOTE',    'en', 'Ask in your own words. Do not type names, phone numbers or e-mail addresses.');
  m('AI_SEARCH_NOTE',    'ar', 'اسأل بكلامك. لا تكتب أسماء أو أرقام هواتف أو عناوين بريد.');
  m('AI_SEARCH_NOTE',    'tr', 'Kendi cümlenle sor. İsim, telefon numarası veya e-posta yazma.');
  m('AI_SEARCH_OFF',     'en', 'Smart search is off now. You can still search and filter the report as usual.');
  m('AI_SEARCH_OFF',     'ar', 'البحث الذكي مغلق الآن. يمكنك البحث والتصفية في التقرير كالمعتاد.');
  m('AI_SEARCH_OFF',     'tr', 'Akıllı arama şu anda kapalı. Raporu her zamanki gibi arayıp filtreleyebilirsin.');
  wwv_flow_imp.import_end(p_auto_install_sup_obj => false);
  commit;
end;
/
