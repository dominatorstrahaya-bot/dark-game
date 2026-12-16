(() => {
  const pages = [...document.querySelectorAll('.page')];
  const navItems = [...document.querySelectorAll('.nav-item')];
  const moreMenu = document.getElementById('more-menu');
  const moreButton = document.getElementById('more-button');
  const modal = document.getElementById('modal-backdrop');
  const toast = document.getElementById('toast');
  let toastTimer;

  // DARK GAME effects: short synthesized UI sounds + mobile haptics.
  let soundEnabled = localStorage.getItem('dgSound') !== 'off';
  let vibrationEnabled = localStorage.getItem('dgVibration') !== 'off';
  let audioContext = null;

  function playTone(kind = 'tap') {
    if (!soundEnabled) return;
    try {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      if (!AudioContextClass) return;
      audioContext ||= new AudioContextClass();
      if (audioContext.state === 'suspended') audioContext.resume();
      const now = audioContext.currentTime;
      const settings = kind === 'reward' ? [620, 980, 0.16] : kind === 'nav' ? [420, 560, 0.07] : kind === 'slot' ? [260, 740, 0.12] : [520, 390, 0.045];
      const osc = audioContext.createOscillator();
      const gain = audioContext.createGain();
      osc.type = kind === 'reward' ? 'sine' : 'triangle';
      osc.frequency.setValueAtTime(settings[0], now);
      osc.frequency.exponentialRampToValueAtTime(settings[1], now + settings[2]);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(kind === 'reward' ? 0.075 : 0.035, now + 0.008);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + settings[2] + 0.06);
      osc.connect(gain); gain.connect(audioContext.destination);
      osc.start(now); osc.stop(now + settings[2] + 0.07);
    } catch (_) { /* Audio is optional; the game must work without it. */ }
  }

  function vibrate(pattern = 10) {
    if (!vibrationEnabled) return;
    try {
      if (window.Telegram?.WebApp?.HapticFeedback) {
        window.Telegram.WebApp.HapticFeedback.impactOccurred('light');
      } else if (navigator.vibrate) {
        navigator.vibrate(pattern);
      }
    } catch (_) { /* Haptics are optional and device-dependent. */ }
  }

  function syncEffectButtons() {
    const sound = document.getElementById('sound-toggle');
    const vibration = document.getElementById('vibration-toggle');
    sound?.classList.toggle('is-on', soundEnabled);
    vibration?.classList.toggle('is-on', vibrationEnabled);
    sound?.setAttribute('aria-pressed', String(soundEnabled));
    vibration?.setAttribute('aria-pressed', String(vibrationEnabled));
    sound?.setAttribute('aria-label', soundEnabled ? 'Выключить звуки' : 'Включить звуки');
    vibration?.setAttribute('aria-label', vibrationEnabled ? 'Выключить вибрацию' : 'Включить вибрацию');
    if (sound) sound.textContent = soundEnabled ? '♫' : '♪';
    if (vibration) vibration.textContent = vibrationEnabled ? '〰' : '⌁';
  }
  syncEffectButtons();
  document.getElementById('sound-toggle')?.addEventListener('click', event => {
    event.stopPropagation(); soundEnabled = !soundEnabled; localStorage.setItem('dgSound', soundEnabled ? 'on' : 'off');
    syncEffectButtons(); if (soundEnabled) playTone('tap');
    showToast(soundEnabled ? 'Звуковые эффекты включены' : 'Звуковые эффекты выключены');
  });
  document.getElementById('vibration-toggle')?.addEventListener('click', event => {
    event.stopPropagation(); vibrationEnabled = !vibrationEnabled; localStorage.setItem('dgVibration', vibrationEnabled ? 'on' : 'off');
    syncEffectButtons(); if (vibrationEnabled) vibrate(14);
    showToast(vibrationEnabled ? 'Вибрация включена' : 'Вибрация выключена');
  });

  function showToast(message) {
    toast.textContent = message;
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('show'), 2600);
  }

  function showPage(name) {
    const target = document.getElementById(`page-${name}`);
    if (!target) return;
    pages.forEach(page => page.classList.toggle('active', page === target));
    navItems.forEach(item => item.classList.toggle('selected', item.dataset.page === name));
    moreMenu.classList.remove('open');
    window.scrollTo({ top: 0, behavior: 'smooth' });
    if (window.Telegram?.WebApp) window.Telegram.WebApp.BackButton.hide();
  }

  document.addEventListener('click', event => {
    const clickedControl = event.target.closest('button, a, [role="button"]');
    if (clickedControl && !clickedControl.matches('#sound-toggle, #vibration-toggle')) {
      const isNavigation = clickedControl.hasAttribute('data-page');
      const isCase = clickedControl.hasAttribute('data-open-case');
      const isSlot = clickedControl.id === 'spin-button';
      playTone(isCase ? 'reward' : isSlot ? 'slot' : isNavigation ? 'nav' : 'tap');
      vibrate(isCase ? [12, 25, 18] : isSlot ? 18 : 9);
      clickedControl.classList.remove('tap-pop');
      requestAnimationFrame(() => clickedControl.classList.add('tap-pop'));
    }
    const pageButton = event.target.closest('[data-page]');
    if (pageButton) {
      event.preventDefault();
      showPage(pageButton.dataset.page);
      return;
    }
    const actionButton = event.target.closest('[data-action]');
    if (actionButton) {
      const action = actionButton.dataset.action;
      showToast(action === 'tournament' ? 'Турнирный раздел будет подключён следующим этапом.' : 'Этот игровой режим пока работает как демонстрация интерфейса.');
      return;
    }
    const caseButton = event.target.closest('[data-open-case]');
    if (caseButton) openDemoCase(caseButton.dataset.openCase);
  });

  moreButton.addEventListener('click', () => moreMenu.classList.toggle('open'));
  document.addEventListener('click', event => {
    if (!event.target.closest('#more-menu') && !event.target.closest('#more-button')) moreMenu.classList.remove('open');
  });

  const rewards = {
    common: [
      ['Полевой жетон', 'COMMON ITEM', '▣'],
      ['Старый компас', 'COMMON ITEM', '⌖'],
      ['Ржавый жетон', 'COMMON ITEM', '☠']
    ],
    rare: [
      ['Неоновый артефакт', 'RARE ITEM', '✥'],
      ['Кристалл зоны', 'RARE ITEM', '◆'],
      ['Маска рейдера', 'RARE ITEM', '◈']
    ],
    legendary: [
      ['Реликвия пустоши', 'LEGENDARY ITEM', '✦'],
      ['Корона выжившего', 'LEGENDARY ITEM', '♛'],
      ['Знак последнего', 'LEGENDARY ITEM', '☬']
    ]
  };

  function openDemoCase(type) {
    const pool = rewards[type] || rewards.common;
    const reward = pool[Math.floor(Math.random() * pool.length)];
    document.getElementById('reward-box').textContent = '…';
    document.getElementById('modal-title').textContent = 'Открываем кейс…';
    document.getElementById('reward-description').textContent = 'Контейнер вскрывается. Определяем демонстрационную награду.';
    document.getElementById('reward-rarity').textContent = 'SCANNING';
    modal.classList.add('show');
    modal.setAttribute('aria-hidden', 'false');
    setTimeout(() => {
      document.getElementById('reward-box').textContent = reward[2];
      document.getElementById('modal-title').textContent = reward[0];
      document.getElementById('reward-description').textContent = 'Это пример предмета, который может появиться в коллекции.';
      document.getElementById('reward-rarity').textContent = reward[1];
      playTone('reward');
      vibrate([18, 35, 28]);
      modal.querySelector('.reward-box')?.classList.remove('reward-reveal');
      requestAnimationFrame(() => modal.querySelector('.reward-box')?.classList.add('reward-reveal'));
    }, 850);
  }

  function closeModal() {
    modal.classList.remove('show');
    modal.setAttribute('aria-hidden', 'true');
  }
  document.getElementById('modal-close').addEventListener('click', closeModal);
  document.getElementById('reward-ok').addEventListener('click', closeModal);
  modal.addEventListener('click', event => { if (event.target === modal) closeModal(); });
  document.addEventListener('keydown', event => { if (event.key === 'Escape') { closeModal(); moreMenu.classList.remove('open'); } });

  const spinButton = document.getElementById('spin-button');
  const symbols = ['☠', '◆', '✦', '♛', '◈', '☣', '✥'];
  let spinning = false;
  spinButton.addEventListener('click', () => {
    if (spinning) return;
    spinning = true;
    const reels = [...document.querySelectorAll('.reel')];
    const result = document.getElementById('slot-result');
    result.textContent = 'БАРАБАНЫ ВРАЩАЮТСЯ…';
    spinButton.disabled = true;
    spinButton.style.opacity = '.65';
    reels.forEach((reel, index) => {
      let ticks = 0;
      const timer = setInterval(() => {
        reel.textContent = symbols[Math.floor(Math.random() * symbols.length)];
        if (ticks % 4 === 0) playTone('slot');
        ticks++;
        if (ticks >= 12 + index * 5) {
          clearInterval(timer);
          if (index === 2) {
            const won = reels.every(item => item.textContent === reels[0].textContent);
            result.textContent = won ? 'КОМБИНАЦИЯ СОБРАНА' : 'ПОПРОБУЙ ЕЩЁ РАЗ';
            spinning = false;
            spinButton.disabled = false;
            spinButton.style.opacity = '1';
          }
        }
      }, 75 + index * 35);
    });
  });

  // Telegram Mini App SDK: safe to run in a normal browser too.
  if (window.Telegram?.WebApp) {
    const tg = window.Telegram.WebApp;
    tg.ready();
    tg.expand();
    tg.setHeaderColor('#09070f');
    tg.setBackgroundColor('#09070f');
    tg.BackButton.onClick(() => showPage('home'));
  }
})();
