(() => {
  'use strict';
  const dialog = document.querySelector('#bookingDialog');
  if (dialog) {
    const form = document.querySelector('#v4BookingForm');
    const label = document.querySelector('#bookingFacilityName');
    document.querySelectorAll('.js-open-booking').forEach(button => {
      button.addEventListener('click', () => {
        if (!form || !dialog.showModal) return;
        const id = button.dataset.facilityId;
        if (!/^\d+$/.test(id || '')) return;
        form.action = `/facilities/${id}/appointments`;
        label.textContent = button.dataset.facilityName || 'Cơ sở y tế';
        dialog.showModal();
        const dateField = form.querySelector('[name="requestedFor"]');
        if (dateField) {
          const date = new Date(Date.now() + 60 * 1000);
          const parts = new Intl.DateTimeFormat('en-CA', {timeZone:'Asia/Ho_Chi_Minh', year:'numeric', month:'2-digit', day:'2-digit', hour:'2-digit', minute:'2-digit', hourCycle:'h23'}).formatToParts(date);
          const val = Object.fromEntries(parts.map(p=>[p.type,p.value]));
          dateField.min = `${val.year}-${val.month}-${val.day}T${val.hour}:${val.minute}`;
        }
      });
    });
    dialog.querySelectorAll('[data-close-dialog]').forEach(button => button.addEventListener('click', () => dialog.close()));
    dialog.addEventListener('click', event => { if (event.target === dialog) dialog.close(); });
  }
  const reminderForm = document.querySelector('.care-reminder-form');
  reminderForm?.addEventListener('submit', async event => {
    event.preventDefault();
    const submit = reminderForm.querySelector('button[type="submit"]');
    const warning = reminderForm.querySelector('[role="alert"]');
    if (submit.disabled) return;
    submit.disabled = true;
    warning.hidden = true;
    try {
      const response = await fetch(reminderForm.action, {
        method: 'POST',
        headers: { Accept: 'application/json' },
        body: new URLSearchParams(new FormData(reminderForm))
      });
      if (response.redirected) {
        warning.textContent = 'Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.';
      } else {
        const data = await response.json();
        if (response.ok && data.ok && data.redirectTo) {
          window.location.assign(data.redirectTo);
          return;
        }
        warning.textContent = data.message || 'Chưa thể thêm nhắc chăm sóc. Vui lòng thử lại.';
      }
    } catch {
      warning.textContent = 'Chưa nhận được phản hồi. Hãy kiểm tra lịch trước khi thử lại.';
    }
    warning.hidden = false;
    submit.disabled = false;
  });

  document.querySelectorAll('.ui-core-task-edit[hidden]').forEach(panel => panel.setAttribute('aria-label', 'Chỉnh sửa nhắc chăm sóc'));
  document.querySelectorAll('form:not(.js-complete-task)').forEach(form => form.addEventListener('submit', event => {
    if (event.defaultPrevented || !form.checkValidity()) return;
    if (form.dataset.confirm && !window.confirm) return;
    const submit = event.submitter;
    if (submit && submit.tagName === 'BUTTON') {
      queueMicrotask(() => { if (!event.defaultPrevented) submit.disabled = true; });
    }
  }));
})();
