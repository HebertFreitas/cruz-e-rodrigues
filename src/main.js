import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';

gsap.registerPlugin(ScrollTrigger);
document.documentElement.classList.add('js');

const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
const WHATS_ESCRITORIO = '5531982151333'; // número geral do site (Cível · Marlon Cruz)
const linkWhats = (texto, numero = WHATS_ESCRITORIO) => `https://wa.me/${numero}?text=${encodeURIComponent(texto)}`;

/* Rolagem suave (Lenis) ligada ao relógio do GSAP, e âncoras com desconto do cabeçalho */
function rolagem() {
  const alturaTopo = () => parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--topo')) || 84;
  let lenis = null;
  if (!calmo) {
    lenis = new Lenis({ duration: 1.15, easing: t => Math.min(1, 1.001 - 2 ** (-10 * t)) });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(t => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
  }
  document.querySelectorAll('a[href^="#"]:not([data-whats])').forEach(a => {
    a.addEventListener('click', e => {
      const id = a.getAttribute('href');
      const alvo = id.length > 1 && document.querySelector(id);
      if (!alvo) return;
      e.preventDefault();
      document.dispatchEvent(new CustomEvent('navegar'));
      const offset = id === '#inicio' ? 0 : -alturaTopo() + 1;
      if (lenis) lenis.scrollTo(alvo, { offset, duration: 1.4 });
      else scrollTo({ top: alvo.getBoundingClientRect().top + scrollY + offset });
    });
  });
  return { parar: () => lenis?.stop(), retomar: () => lenis?.start() };
}

/* Quebra o texto em palavras (.pal > i) para subirem uma a uma */
function quebraPalavras(el) {
  let n = 0;
  const percorre = no => {
    [...no.childNodes].forEach(filho => {
      if (filho.nodeType === Node.TEXT_NODE) {
        const frag = document.createDocumentFragment();
        filho.textContent.split(/(\s+)/).forEach(parte => {
          if (!parte) return;
          if (!parte.trim()) { frag.appendChild(document.createTextNode(parte)); return; }
          const pal = document.createElement('span');
          pal.className = 'pal';
          pal.style.setProperty('--p', n++);
          const i = document.createElement('i');
          i.textContent = parte;
          pal.appendChild(i);
          frag.appendChild(pal);
        });
        filho.replaceWith(frag);
      } else if (filho.nodeType === Node.ELEMENT_NODE) {
        percorre(filho);
      }
    });
  };
  percorre(el);
}

/* Revelação ao entrar na tela, com atraso em cascata entre irmãos */
function revelacao() {
  const itens = [...document.querySelectorAll('.revelar')];
  if (calmo) { itens.forEach(el => el.classList.add('dentro')); return { ligar() {} }; }
  document.querySelectorAll('.titulo.revelar').forEach(quebraPalavras);
  itens.forEach(el => {
    const irmaos = [...el.parentElement.children].filter(c => c.classList.contains('revelar'));
    const i = irmaos.indexOf(el);
    if (i > 0) el.style.setProperty('--atraso', `${Math.min(i, 6) * 90}ms`);
  });
  const obs = new IntersectionObserver(entradas => {
    entradas.forEach(e => {
      if (!e.isIntersecting) return;
      e.target.classList.add('dentro');
      obs.unobserve(e.target);
    });
  }, { rootMargin: '0px 0px -10% 0px', threshold: .08 });
  return { ligar: () => itens.forEach(el => obs.observe(el)) };
}

/* Paralaxe nas molduras e saída suave da capa */
function paralaxe() {
  if (calmo) return;
  gsap.utils.toArray('.moldura--paralaxe img').forEach(img => {
    gsap.fromTo(img, { yPercent: -7 }, { yPercent: 7, ease: 'none', scrollTrigger: { trigger: img.parentElement, start: 'top bottom', end: 'bottom top', scrub: true } });
  });
  gsap.matchMedia().add('(min-width: 769px)', () => {
    gsap.to('.capa-foto img', { yPercent: 6, ease: 'none', scrollTrigger: { trigger: '.capa', start: 'top top', end: 'bottom top', scrub: true } });
    gsap.to('.capa-conteudo', { yPercent: -10, opacity: 0, ease: 'none', scrollTrigger: { trigger: '.capa', start: '30% top', end: '90% top', scrub: true } });
  });
}

/* Abertura da capa */
function abertura() {
  if (calmo) return;
  gsap.timeline({ delay: .1, defaults: { ease: 'expo.out' } })
    .fromTo('.capa-foto img', { scale: 1.12 }, { scale: 1, duration: 2.6, ease: 'power3.out' }, 0)
    .from('.capa-marca', { y: 12, opacity: 0, duration: 1.1 }, .1)
    .from('.capa-titulo .linha > span', { yPercent: 110, duration: 1.4, stagger: .1 }, .15)
    .from('.capa-sub', { y: 16, opacity: 0, duration: 1.2 }, .5)
    .from('.atalhos', { y: 24, opacity: 0, duration: 1.3 }, .7)
    .from('.topo', { opacity: 0, duration: 1.2, clearProps: 'opacity' }, .4);
}

/* Diferenciais: a seção prende na tela e a rolagem vertical empurra o trilho para o lado */
function diferenciais() {
  const secao = document.querySelector('.dif');
  if (!secao) return;
  const trilho = secao.querySelector('.dif-trilho');
  const distancia = () => Math.max(0, trilho.scrollWidth - innerWidth);
  const topoSecao = () => secao.getBoundingClientRect().top + scrollY;
  const deslocamento = el => el.getBoundingClientRect().left - trilho.getBoundingClientRect().left;
  // posição de rolagem em que `el` chega a `fracao` da largura da tela
  const quando = (el, fracao) => topoSecao() + deslocamento(el) - innerWidth * fracao;
  const ajustaAltura = () => { secao.style.height = `${distancia() + innerHeight}px`; };
  ajustaAltura();
  ScrollTrigger.addEventListener('refreshInit', ajustaAltura);

  gsap.to(trilho, { x: () => -distancia(), ease: 'none', scrollTrigger: { trigger: secao, start: 'top top', end: () => `+=${distancia()}`, scrub: true, invalidateOnRefresh: true } });
  if (calmo) return;

  const linhas = secao.querySelector('.dif-linhas');
  gsap.fromTo(secao.querySelector('.dif-linha'), { scaleX: 0 }, { scaleX: 1, ease: 'none', scrollTrigger: { start: () => quando(linhas, .8), end: () => quando(linhas, .8) + linhas.offsetWidth - innerWidth * .2, scrub: true, invalidateOnRefresh: true } });

  secao.querySelectorAll('.dif-item').forEach(item => {
    const haste = item.querySelector('.dif-haste b');
    const ponto = item.querySelector('.dif-haste i');
    const textos = item.querySelectorAll('.dif-texto em > span, .dif-texto p > span');
    gsap.timeline({ scrollTrigger: { start: () => quando(item, .96), end: () => quando(item, .68), scrub: true, invalidateOnRefresh: true } })
      .fromTo(haste, { scaleY: 0 }, { scaleY: 1, ease: 'none', duration: .5 })
      .fromTo(ponto, { scale: 0 }, { scale: 1, ease: 'back.out(2)', duration: .25 }, .4)
      .fromTo(textos, { yPercent: 105 }, { yPercent: 0, ease: 'power2.out', duration: .6, stagger: .12 }, .2);
  });
}

/* Contagem dos números ao entrar na tela */
function contadores() {
  const fmt = new Intl.NumberFormat('pt-BR');
  document.querySelectorAll('[data-conta]').forEach(el => {
    const alvo = Number(el.dataset.conta);
    const original = el.textContent;
    const prefixo = original.match(/^\D*/)[0];
    const sufixo = original.match(/\D*$/)[0];
    if (calmo) return;
    const estado = { v: 0 };
    el.textContent = `${prefixo}0${sufixo}`;
    gsap.to(estado, {
      v: alvo, duration: 2.2, ease: 'power3.out',
      scrollTrigger: { trigger: el, start: 'top 88%', once: true },
      onUpdate: () => { el.textContent = `${prefixo}${fmt.format(Math.round(estado.v))}${sufixo}`; },
      onComplete: () => { el.textContent = original; },
    });
  });
}

/* Cabeçalho: fica sólido ao rolar, troca para tema claro sobre seções claras,
   recolhe ao descer e volta ao subir. Menu em tela cheia. */
function cabecalho(rola) {
  const topo = document.querySelector('.topo');
  const botao = document.querySelector('.menu-botao');
  const menu = document.getElementById('menu');
  const claras = [...document.querySelectorAll('.secao--clara')];
  let ultimo = scrollY;
  const aberto = () => botao.getAttribute('aria-expanded') === 'true';

  const atualiza = () => {
    const y = scrollY;
    topo.classList.toggle('solido', y > 40 && !aberto());
    const meio = topo.offsetHeight / 2;
    topo.classList.toggle('claro', !aberto() && claras.some(s => { const r = s.getBoundingClientRect(); return r.top <= meio && r.bottom >= meio; }));
    if (y > ultimo + 2 && y > innerHeight * .8 && !aberto()) topo.classList.add('recolhido');
    else if (y < ultimo - 2 || y < 80) topo.classList.remove('recolhido');
    ultimo = y;
  };
  addEventListener('scroll', atualiza, { passive: true });
  atualiza();

  const alterna = abrir => {
    botao.setAttribute('aria-expanded', String(abrir));
    botao.setAttribute('aria-label', abrir ? 'Fechar menu' : 'Abrir menu');
    if (abrir) {
      menu.hidden = false;
      void menu.offsetWidth; // força o reflow para a cortina animar
      menu.classList.add('aberto');
      topo.classList.remove('solido', 'claro');
      rola.parar();
    } else {
      menu.classList.remove('aberto');
      setTimeout(() => { if (!aberto()) menu.hidden = true; }, 900);
      rola.retomar();
      atualiza();
    }
  };
  botao.addEventListener('click', () => alterna(!aberto()));
  document.addEventListener('navegar', () => aberto() && alterna(false));
  addEventListener('keydown', e => { if (e.key === 'Escape' && aberto()) alterna(false); });
}

/* WhatsApp: links genéricos e formulário que monta a mensagem para o advogado da área */
function whatsapp() {
  document.querySelectorAll('[data-whats]').forEach(a => {
    a.href = linkWhats(a.dataset.whats);
    a.target = '_blank';
    a.rel = 'noopener';
  });
  const form = document.querySelector('.formulario');
  const aviso = form.querySelector('.formulario-aviso');
  const nome = form.elements.nome;
  form.addEventListener('submit', e => {
    e.preventDefault();
    const valorNome = nome.value.trim();
    const opcao = form.querySelector('input[name="area"]:checked');
    const mensagem = form.elements.mensagem.value.trim();
    if (!valorNome) {
      nome.classList.add('erro');
      nome.focus();
      aviso.textContent = 'Preencha seu nome para continuarmos.';
      return;
    }
    nome.classList.remove('erro');
    let texto = `Olá! Meu nome é ${valorNome}. Gostaria de falar sobre ${opcao.value}.`;
    if (mensagem) texto += `\n\n${mensagem}`;
    aviso.textContent = 'Abrindo o WhatsApp com a sua mensagem…';
    window.open(linkWhats(texto, opcao.dataset.num), '_blank', 'noopener');
  });
  nome.addEventListener('input', () => { nome.classList.remove('erro'); aviso.textContent = ''; });
}

const ano = document.getElementById('ano');
if (ano) ano.textContent = String(new Date().getFullYear());

const rola = rolagem();
const revela = revelacao();
paralaxe();
diferenciais();
contadores();
cabecalho(rola);
whatsapp();
abertura();
revela.ligar();
document.fonts?.ready.then(() => ScrollTrigger.refresh());
