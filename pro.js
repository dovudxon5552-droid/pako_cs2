/* PRO sotib olish — to'lov va obuna tekshiruvi */

const PRO_CARD = '6262 9200 9107 7528';
const PRO_STORAGE_KEY = 'pako_pro_unlocked';
const OWNER_SESSION_KEY = 'pako_owner_mode';

/* Faqat siz uchun — PIN ni o'zgartiring, hech kimga bermang */
const PRO_OWNER_PIN = 'PAKOCS2';

const proCodes = [
  {
    title: 'Max FPS paket',
    desc: 'FPS ni oshiruvchi konsol buyruqlari',
    code: 'fps_max 0; cl_forcepreload 1; r_drawtracers_firstperson 0; mat_disable_fancy_blending 1',
  },
  {
    title: 'Pro Crosshair (yashirin)',
    desc: 'Eng aniq nishon sozlamasi',
    code: 'cl_crosshairstyle 4; cl_crosshairsize 1.5; cl_crosshairthickness 0; cl_crosshairgap -2; cl_crosshaircolor 1; cl_crosshairdot 0',
  },
  {
    title: 'Jumpthrow bind',
    desc: 'Granata otish uchun',
    code: 'alias "+jumpthrow" "+jump;-attack; alias "-jumpthrow" "-jump"; bind "v" "+jumpthrow"',
  },
  {
    title: 'Quick switch bind',
    desc: 'Tez qurol almashtirish',
    code: 'bind "mouse4" "slot10"; bind "mouse5" "slot8"; bind "q" "lastinv"',
  },
  {
    title: 'Sound boost',
    desc: 'Ovozni aniqroq eshitish',
    code: 'snd_headphone_pan_exponent 2; snd_front_headphone_position 45; snd_rear_headphone_position 135',
  },
  {
    title: 'Radar PRO',
    desc: 'Kengaytirilgan radar',
    code: 'cl_radar_scale 0.4; cl_radar_always_centered 0; cl_hud_radar_scale 1.15',
  },
  {
    title: 'Viewmodel PRO',
    desc: 'Qo\'l modeli (ko\'proq ko\'rinish)',
    code: 'viewmodel_fov 68; viewmodel_offset_x 2.5; viewmodel_offset_y 0; viewmodel_offset_z -1.5',
  },
  {
    title: 'Bhop yordam (mashq)',
    desc: 'Scroll jump bind',
    code: 'bind "mwheeldown" "+jump"; bind "mwheelup" "+jump"; bind "space" "+jump"',
  },
];

const proState = {
  payMethod: null,
  paymentConfirmed: false,
  telegramOpened: false,
  instagramOpened: false,
  verifying: false,
};

function isOwnerMode() {
  return sessionStorage.getItem(OWNER_SESSION_KEY) === '1';
}

function enableOwnerMode() {
  sessionStorage.setItem(OWNER_SESSION_KEY, '1');
}

function isProUnlocked() {
  return localStorage.getItem(PRO_STORAGE_KEY) === '1';
}

function setProUnlocked() {
  localStorage.setItem(PRO_STORAGE_KEY, '1');
}

function resetProSession() {
  proState.payMethod = null;
  proState.paymentConfirmed = false;
  proState.telegramOpened = false;
  proState.instagramOpened = false;
  proState.verifying = false;
}

function openProModal() {
  if (isOwnerMode()) {
    openUnlockModal();
    return;
  }
  if (isProUnlocked()) {
    openUnlockModal();
    return;
  }
  resetProSession();
  resetProModalUI();
  document.getElementById('proModal').hidden = false;
  document.body.style.overflow = 'hidden';
}

function tryOwnerPin(pin) {
  if (pin !== PRO_OWNER_PIN) {
    showToastPro('Noto\'g\'ri PIN');
    return false;
  }
  enableOwnerMode();
  closeProModal();
  openUnlockModal();
  showToastPro('Admin: PRO kodlar ochildi');
  updateProButtonsUI();
  return true;
}

function closeProModal() {
  document.getElementById('proModal').hidden = true;
  document.body.style.overflow = '';
}

function openUnlockModal() {
  renderProCodes();
  document.getElementById('proUnlockModal').hidden = false;
  document.body.style.overflow = 'hidden';
}

function closeUnlockModal() {
  document.getElementById('proUnlockModal').hidden = true;
  if (document.getElementById('proModal').hidden) {
    document.body.style.overflow = '';
  }
}

function resetProModalUI() {
  document.querySelectorAll('.pay-method').forEach((b) => b.classList.remove('pay-method--active'));
  document.getElementById('cardBox').hidden = true;
  document.getElementById('payCheckLabel').hidden = true;
  document.getElementById('confirmPayment').checked = false;
  document.getElementById('verifyPaymentBtn').disabled = true;

  document.getElementById('statusTelegram').textContent = 'Kutilmoqda';
  document.getElementById('statusTelegram').className = 'social-step__status';
  document.getElementById('statusInstagram').textContent = 'Kutilmoqda';
  document.getElementById('statusInstagram').className = 'social-step__status';
  document.getElementById('verifySocialBtn').disabled = true;

  switchProTab('pay');
  updatePayVerifyButton();
  updateSocialVerifyButton();
}

function switchProTab(tab) {
  document.querySelectorAll('.pro-tabs__btn').forEach((btn) => {
    const active = btn.dataset.proTab === tab;
    btn.classList.toggle('pro-tabs__btn--active', active);
    btn.setAttribute('aria-selected', active);
  });
  document.getElementById('proPanelPay').hidden = tab !== 'pay';
  document.getElementById('proPanelSocial').hidden = tab !== 'social';
}

function updatePayVerifyButton() {
  const btn = document.getElementById('verifyPaymentBtn');
  const can =
    proState.payMethod &&
    proState.paymentConfirmed &&
    !proState.verifying;
  btn.disabled = !can;
}

function updateSocialVerifyButton() {
  const btn = document.getElementById('verifySocialBtn');
  const can =
    proState.telegramOpened &&
    proState.instagramOpened &&
    !proState.verifying;
  btn.disabled = !can;
}

function selectPayMethod(method) {
  proState.payMethod = method;
  proState.paymentConfirmed = false;

  document.querySelectorAll('.pay-method').forEach((b) => {
    b.classList.toggle('pay-method--active', b.dataset.pay === method);
  });

  const label = method === 'humo' ? 'Humo' : 'Uzcard';
  document.getElementById('cardTypeLabel').textContent = label;
  document.getElementById('cardNumber').textContent = PRO_CARD;
  document.getElementById('cardBox').hidden = false;
  document.getElementById('payCheckLabel').hidden = false;
  document.getElementById('confirmPayment').checked = false;

  updatePayVerifyButton();
}

async function runVerification(btn, onSuccess) {
  if (proState.verifying) return;
  proState.verifying = true;
  btn.disabled = true;
  const originalHTML = btn.innerHTML;
  btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Tekshirilmoqda...';

  await new Promise((r) => setTimeout(r, 2800));

  proState.verifying = false;
  setProUnlocked();
  closeProModal();
  onSuccess();
  showToastPro('Muvaffaqiyat! PRO kodlar ochildi.');
  updateProButtonsUI();
}

function showToastPro(msg) {
  const toast = document.getElementById('toast');
  if (!toast) return;
  toast.textContent = msg;
  toast.classList.add('show');
  clearTimeout(showToastPro._t);
  showToastPro._t = setTimeout(() => toast.classList.remove('show'), 3000);
}

function renderProCodes() {
  const list = document.getElementById('proCodesList');
  if (!list) return;

  list.innerHTML = proCodes
    .map(
      (item, i) => `
    <article class="pro-code-item">
      <div class="pro-code-item__head">
        <span class="pro-code-item__num">${String(i + 1).padStart(2, '0')}</span>
        <div>
          <h3>${item.title}</h3>
          <p>${item.desc}</p>
        </div>
      </div>
      <code class="pro-code-item__code">${item.code}</code>
      <button type="button" class="btn btn--primary btn--sm pro-code-copy" data-code="${encodeURIComponent(item.code)}">
        <i class="fa-regular fa-copy"></i> NUSXALASH
      </button>
    </article>
  `
    )
    .join('');

  list.querySelectorAll('.pro-code-copy').forEach((btn) => {
    btn.addEventListener('click', () => {
      const code = decodeURIComponent(btn.dataset.code);
      navigator.clipboard?.writeText(code).then(() => showToastPro('Kod nusxalandi!'));
    });
  });
}

function updateProButtonsUI() {
  const owner = isOwnerMode();
  const unlocked = isProUnlocked();

  document.querySelectorAll('#openProBtn, #buyProSectionBtn').forEach((btn) => {
    if (!btn) return;
    btn.classList.remove('btn--pro-active', 'btn--pro-owner');

    if (owner) {
      btn.innerHTML = '<i class="fa-solid fa-crown"></i><span class="btn__label"> PRO</span>';
      btn.classList.add('btn--pro-owner');
    } else if (unlocked) {
      btn.innerHTML = '<i class="fa-solid fa-unlock"></i><span class="btn__label"> PRO OCHIQ</span>';
      btn.classList.add('btn--pro-active');
    } else {
      const isHeader = btn.id === 'openProBtn';
      btn.innerHTML = isHeader
        ? '<i class="fa-solid fa-crown"></i><span class="btn__label"> PRO</span>'
        : '<i class="fa-solid fa-cart-shopping"></i> PRO SOTIB OLISH';
    }
  });
}

function initOwnerBypass() {
  let logoClicks = 0;
  let logoTimer = null;
  let pinBuffer = '';

  document.querySelector('.header .logo')?.addEventListener('click', (e) => {
    if (e.altKey) {
      e.preventDefault();
      const pin = prompt('Admin PIN kiriting:');
      if (pin !== null) tryOwnerPin(pin.trim());
      return;
    }

    logoClicks += 1;
    clearTimeout(logoTimer);
    logoTimer = setTimeout(() => {
      if (logoClicks >= 5) {
        const pin = prompt('Admin PIN:');
        if (pin !== null) tryOwnerPin(pin.trim());
      }
      logoClicks = 0;
    }, 1800);
  });

  document.addEventListener('keydown', (e) => {
    if (e.ctrlKey && e.shiftKey && e.key.toLowerCase() === 'o') {
      e.preventDefault();
      if (isOwnerMode()) {
        openUnlockModal();
        showToastPro('Admin: kodlar oynasi');
      } else {
        const pin = prompt('Admin PIN:');
        if (pin !== null) tryOwnerPin(pin.trim());
      }
      return;
    }

    const proModal = document.getElementById('proModal');
    if (proModal?.hidden) {
      pinBuffer = '';
      return;
    }

    if (e.key.length === 1) {
      pinBuffer += e.key;
      if (pinBuffer.length > 24) pinBuffer = pinBuffer.slice(-24);
      if (pinBuffer.toUpperCase().includes(PRO_OWNER_PIN)) {
        pinBuffer = '';
        tryOwnerPin(PRO_OWNER_PIN);
      }
    }
  });
}

function initProShop() {
  const proModal = document.getElementById('proModal');
  const unlockModal = document.getElementById('proUnlockModal');
  if (!proModal) return;

  document.getElementById('openProBtn')?.addEventListener('click', openProModal);
  document.getElementById('buyProSectionBtn')?.addEventListener('click', openProModal);

  document.querySelectorAll('[data-close-pro-modal]').forEach((el) => {
    el.addEventListener('click', closeProModal);
  });
  document.querySelectorAll('[data-close-unlock-modal]').forEach((el) => {
    el.addEventListener('click', closeUnlockModal);
  });

  document.querySelectorAll('.pro-tabs__btn').forEach((btn) => {
    btn.addEventListener('click', () => switchProTab(btn.dataset.proTab));
  });

  document.querySelectorAll('.pay-method').forEach((btn) => {
    btn.addEventListener('click', () => selectPayMethod(btn.dataset.pay));
  });

  document.getElementById('confirmPayment')?.addEventListener('change', (e) => {
    proState.paymentConfirmed = e.target.checked;
    updatePayVerifyButton();
  });

  document.getElementById('copyCardBtn')?.addEventListener('click', () => {
    const num = PRO_CARD.replace(/\s/g, '');
    navigator.clipboard?.writeText(num).then(() => showToastPro('Karta raqami nusxalandi!'));
  });

  document.getElementById('verifyPaymentBtn')?.addEventListener('click', () => {
    if (!proState.payMethod || !proState.paymentConfirmed) {
      showToastPro('Avval to\'lov qiling va belgilang!');
      return;
    }
    const btn = document.getElementById('verifyPaymentBtn');
    runVerification(btn, openUnlockModal);
  });

  document.getElementById('proTelegramBtn')?.addEventListener('click', () => {
    proState.telegramOpened = true;
    const st = document.getElementById('statusTelegram');
    st.textContent = 'Ochildi ✓';
    st.classList.add('social-step__status--ok');
    document.getElementById('stepTelegram')?.classList.add('social-step--done');
    updateSocialVerifyButton();
  });

  document.getElementById('proInstagramBtn')?.addEventListener('click', () => {
    proState.instagramOpened = true;
    const st = document.getElementById('statusInstagram');
    st.textContent = 'Ochildi ✓';
    st.classList.add('social-step__status--ok');
    document.getElementById('stepInstagram')?.classList.add('social-step--done');
    updateSocialVerifyButton();
  });

  document.getElementById('verifySocialBtn')?.addEventListener('click', () => {
    if (!proState.telegramOpened || !proState.instagramOpened) {
      showToastPro('Avval Telegram va Instagramga obuna bo\'ling!');
      return;
    }
    const btn = document.getElementById('verifySocialBtn');
    runVerification(btn, openUnlockModal);
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (!unlockModal.hidden) closeUnlockModal();
      else if (!proModal.hidden) closeProModal();
    }
  });

  initOwnerBypass();
  updateProButtonsUI();
}

document.addEventListener('DOMContentLoaded', initProShop);
