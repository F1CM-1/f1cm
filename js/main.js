/* ============ APPLICATION ENTRYPOINT ============ */
document.addEventListener('DOMContentLoaded', async () => {
  applyTheme(lsGet('f1m_theme') || 'dark');
  populateSettingsInputs();
  initSupabaseClient();
  bindAuthListener();

  if (!sb) {
    document.getElementById('login-gate')?.classList.add('on');
    document.body.className = 'locked';
    return;
  }

  try {
    const { data } = await sb.auth.getSession();
    if (data?.session?.user) {
      currentUser = data.session.user;
      await onAuthenticated();
    } else {
      document.getElementById('login-gate')?.classList.add('on');
      document.body.className = 'locked';
    }
  } catch (_) {
    document.getElementById('login-gate')?.classList.add('on');
    document.body.className = 'locked';
  }
});
