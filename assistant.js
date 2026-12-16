(() => {
  const panel = document.querySelector('#assistant');
  const toggle = document.querySelector('.bot-button');
  const log = panel.querySelector('.messages');
  const scroller = panel.querySelector('.chat-scroll');
  const field = panel.querySelector('input');
  const whatsapp = document.querySelector('.wa-button').href;

  function show(open) {
    panel.hidden = !open;
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Close TechMantra assistant' : 'Open TechMantra assistant');
    const start = matchMedia('(pointer:coarse)').matches ? panel.querySelector('.chat-title button') : field;
    (open ? start : toggle).focus({preventScroll:true});
  }
  toggle.onclick = () => show(panel.hidden);
  panel.querySelector('.chat-title button').onclick = () => show(false);
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && !panel.hidden) show(false);
  });
  function message(text, url, label, question = false) {
    const line = document.createElement('p');
    line.textContent = text;
    if (question) line.className = 'question';
    if (url) {
      const link = document.createElement('a');
      link.href = url;
      link.textContent = label;
      if (url === whatsapp) {
        link.target = '_blank';
        link.rel = 'noopener';
      } else {
        link.onclick = () => {
          show(false);
          const target = document.querySelector(url);
          target.tabIndex = -1;
          target.focus({preventScroll:true});
        };
      }
      line.append(link);
    }
    log.append(line);
    if (question) {
      panel.querySelector('.chat-intro').hidden = true;
      panel.classList.add('in-chat');
    }
    scroller.scrollTop = scroller.scrollHeight;
  }
  const topics = [
    [/\bai\b|chatbot|automation|machine learning/, 'automation'],
    [/shop|store|commerce|cart/, 'commerce'],
    [/seo|marketing|ads/, 'search'],
    [/wordpress|cms/, 'cms'],
    [/redesign|ui\/ux|graphic/, 'design'],
    [/hosting|domain|cloud|migration/, 'cloud'],
    [/maintenance|support|repair|speed/, 'support'],
    [/mobile|android|ios/, 'mobile'],
    [/portal|web app|saas|dashboard/, 'apps'],
    [/erp|software/, 'erp'],
    [/api|integration/, 'api'],
    [/website|web design|development|landing page/, 'web']
  ];
  function answer(text) {
    if (!text) return;
    message(text, null, null, true);
    const q = text.toLowerCase();
    const topic = topics.find(([pattern]) => pattern.test(q))?.[1];
    if (/audit|offer|free|discount/.test(q)) {
      message('Get a free consultation and website audit. Include your website address if you have one.', '#budget', 'See the offer');
    } else if (/contact|whatsapp|talk|phone|call|team|human|number/.test(q)) {
      message('Call +91 73519 15071 or email info@tech-mantra.org. You can also start a separate WhatsApp chat.', whatsapp, 'Open WhatsApp ↗');
    } else if (/price|pricing|cost|rate|budget|plan|how much|kitna|paisa|charge/.test(q)) {
      if (topic && !['web','commerce','cms'].includes(topic)) {
        message('We quote this service based on your requirements. Share the features and timeline you have in mind.', '#contact', 'Get an estimate');
      } else {
        const plans = [...document.querySelectorAll('.plan')].map(plan => plan.querySelector('h3').textContent + ' — ' + plan.querySelector('.price').textContent);
        message(plans.join('\n') + '\nFinal pricing depends on scope.', '#budget', 'Compare plans');
      }
    } else if (topic) {
      const card = document.getElementById('service-' + topic);
      message(card.querySelector('p').textContent, '#' + card.id, card.querySelector('h3').textContent);
    } else if (/service|solution|build|project/.test(q)) {
      message('We build websites, online stores, apps and AI tools. We also offer design, SEO, integrations, hosting and ongoing support.', '#services', 'Explore all services');
    } else if (/hello|^hi\b|hey|namaste/.test(q)) {
      message('Hello! Ask about website pricing, AI, online stores or a free audit.');
    } else {
      message('I can help with services, pricing and offers. For another question, please ask our team.', '#contact', 'Contact TechMantra');
    }
  }
  panel.querySelectorAll('.quick-answers button').forEach(button => {
    button.onclick = () => answer(button.dataset.answer);
  });
  panel.querySelector('form').onsubmit = event => {
    event.preventDefault();
    answer(field.value.trim());
    field.value = '';
  };
  const updateChatPosition = () => {
    document.body.classList.toggle('at-hero', window.scrollY < 70 && panel.hidden);
  };
  window.addEventListener('scroll', updateChatPosition, {passive:true});
  new MutationObserver(updateChatPosition).observe(panel, {attributes:true, attributeFilter:['hidden']});
  updateChatPosition();
})();
