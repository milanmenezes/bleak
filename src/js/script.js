import Masonry from 'masonry-layout';
import imagesLoaded from 'imagesloaded';
import hljs from 'highlight.js/lib/core';
import bash from 'highlight.js/lib/languages/bash';
import c from 'highlight.js/lib/languages/c';
import cpp from 'highlight.js/lib/languages/cpp';
import csharp from 'highlight.js/lib/languages/csharp';
import css from 'highlight.js/lib/languages/css';
import diff from 'highlight.js/lib/languages/diff';
import dockerfile from 'highlight.js/lib/languages/dockerfile';
import go from 'highlight.js/lib/languages/go';
import graphql from 'highlight.js/lib/languages/graphql';
import handlebars from 'highlight.js/lib/languages/handlebars';
import ini from 'highlight.js/lib/languages/ini';
import java from 'highlight.js/lib/languages/java';
import javascript from 'highlight.js/lib/languages/javascript';
import json from 'highlight.js/lib/languages/json';
import kotlin from 'highlight.js/lib/languages/kotlin';
import markdown from 'highlight.js/lib/languages/markdown';
import nginx from 'highlight.js/lib/languages/nginx';
import php from 'highlight.js/lib/languages/php';
import plaintext from 'highlight.js/lib/languages/plaintext';
import powershell from 'highlight.js/lib/languages/powershell';
import python from 'highlight.js/lib/languages/python';
import ruby from 'highlight.js/lib/languages/ruby';
import rust from 'highlight.js/lib/languages/rust';
import scss from 'highlight.js/lib/languages/scss';
import shell from 'highlight.js/lib/languages/shell';
import sql from 'highlight.js/lib/languages/sql';
import swift from 'highlight.js/lib/languages/swift';
import typescript from 'highlight.js/lib/languages/typescript';
import xml from 'highlight.js/lib/languages/xml';
import yaml from 'highlight.js/lib/languages/yaml';

const languages = {
    bash, sh: bash, zsh: bash,
    c, cpp, csharp, cs: csharp,
    css, scss, diff, dockerfile, docker: dockerfile,
    go, graphql, handlebars, hbs: handlebars,
    ini, toml: ini, java,
    javascript, js: javascript, jsx: javascript,
    json, kotlin, markdown, md: markdown,
    nginx, php, plaintext, text: plaintext,
    powershell, python, py: python,
    ruby, rust, shell, sql, swift,
    typescript, ts: typescript, tsx: typescript,
    xml, html: xml, svg: xml, yaml, yml: yaml
};

Object.entries(languages).forEach(([name, def]) => hljs.registerLanguage(name, def));

document.addEventListener('DOMContentLoaded', () => {
    const html = document.documentElement;
    const body = document.body;

    /* ==========================================================================
       Accessible Mobile Menu
       ========================================================================== */

    const menuEl = document.getElementById('menu');
    let menuActive = false;
    let lastTrigger = null;

    function setMenuOpen(open, trigger) {
        if (!menuEl || open === menuActive) return;
        menuActive = open;

        document.querySelectorAll('[data-action="menu"][aria-expanded]').forEach((btn) => {
            btn.setAttribute('aria-expanded', String(open));
        });

        if (open) {
            lastTrigger = trigger || document.activeElement;
            html.classList.add('menu-initial');
            menuEl.classList.add('initial');
            requestAnimationFrame(() => {
                html.classList.add('menu-active');
                menuEl.classList.add('active');
                const closeBtn = menuEl.querySelector('.menu-close');
                if (closeBtn) closeBtn.focus();
            });
        } else {
            menuEl.classList.remove('active');
            html.classList.remove('menu-active');
            window.setTimeout(() => {
                if (!menuActive) {
                    menuEl.classList.remove('initial');
                    html.classList.remove('menu-initial');
                }
            }, 300);
            if (lastTrigger && typeof lastTrigger.focus === 'function') {
                lastTrigger.focus();
                lastTrigger = null;
            }
        }
    }

    document.addEventListener('click', (event) => {
        const trigger = event.target.closest('[data-action="menu"]');
        if (trigger) {
            event.preventDefault();
            setMenuOpen(!menuActive, trigger);
            return;
        }

        if (menuActive && event.target.closest('.overlay, #menu a, #menu button[data-portal]')) {
            setMenuOpen(false);
        }
    });

    document.addEventListener('keydown', (event) => {
        if (event.key === 'Escape' && menuActive) {
            setMenuOpen(false);
        }
    });

    /* ==========================================================================
       Masonry Grid (preserves original Bleak layout, fixes cached/lazy images)
       ========================================================================== */

    const postList = document.querySelector('.post-list');
    if (postList) {
        const msnry = new Masonry(postList, {
            itemSelector: '.post',
            isAnimated: false,
            gutter: 0,
            columnWidth: 1,
            transitionDuration: 0
        });

        const setImageRatio = (img) => {
            const figure = img.closest('.post-image');
            if (!figure) return;
            const w = img.naturalWidth || img.width;
            const h = img.naturalHeight || img.height;
            if (w > 0 && h > 0) {
                figure.style.height = '0';
                figure.style.paddingBottom = `${(100 / w) * h}%`;
                msnry.layout();
            }
        };

        postList.querySelectorAll('.post .post-image img').forEach((img) => {
            if (img.complete && (img.naturalWidth || img.width) > 0) {
                setImageRatio(img);
            } else {
                img.addEventListener('load', () => setImageRatio(img), { once: true });
            }
        });

        imagesLoaded(postList, () => {
            msnry.layout();
        });
    }

    /* ==========================================================================
       Syntax Highlighting, Line Numbers & Copy Button
       ========================================================================== */

    const copyLabel = body.dataset.copyLabel || 'Copy';
    const copiedLabel = body.dataset.copiedLabel || 'Copied';

    async function copyText(text) {
        if (navigator.clipboard && navigator.clipboard.writeText) {
            await navigator.clipboard.writeText(text);
            return;
        }
        const area = document.createElement('textarea');
        area.value = text;
        area.setAttribute('readonly', '');
        area.style.position = 'fixed';
        area.style.opacity = '0';
        document.body.appendChild(area);
        area.select();
        document.execCommand('copy');
        document.body.removeChild(area);
    }

    document.querySelectorAll('pre code').forEach((codeEl) => {
        const pre = codeEl.parentElement;
        if (!pre || pre.classList.contains('codeblock')) return;

        const rawText = codeEl.textContent || '';
        hljs.highlightElement(codeEl);

        const lineCount = rawText.replace(/\n$/, '').split('\n').length;
        const linesEl = document.createElement('div');
        linesEl.className = 'lines';
        linesEl.setAttribute('aria-hidden', 'true');
        const frag = document.createDocumentFragment();
        for (let i = 1; i <= lineCount; i += 1) {
            const span = document.createElement('span');
            span.className = 'line';
            span.textContent = String(i);
            frag.appendChild(span);
        }
        linesEl.appendChild(frag);

        const copyBtn = document.createElement('button');
        copyBtn.type = 'button';
        copyBtn.className = 'codeblock-copy';
        copyBtn.textContent = copyLabel;
        copyBtn.setAttribute('aria-label', copyLabel);
        let resetTimer = null;
        copyBtn.addEventListener('click', async () => {
            try {
                await copyText(rawText);
                copyBtn.textContent = copiedLabel;
                copyBtn.classList.add('is-copied');
                window.clearTimeout(resetTimer);
                resetTimer = window.setTimeout(() => {
                    copyBtn.textContent = copyLabel;
                    copyBtn.classList.remove('is-copied');
                }, 1800);
            } catch (_) {
                // Ignore clipboard denial errors
            }
        });

        pre.classList.add('codeblock');
        pre.appendChild(linesEl);
        pre.appendChild(copyBtn);
    });

    /* ==========================================================================
       Koenig Gallery Aspect Ratios (Null-Safe)
       ========================================================================== */

    document.querySelectorAll('.kg-gallery-image img').forEach((image) => {
        const container = image.closest('.kg-gallery-image');
        const width = Number(image.getAttribute('width'));
        const height = Number(image.getAttribute('height'));
        if (container && width > 0 && height > 0) {
            container.style.flex = `${width / height} 1 0%`;
        }
    });

    /* ==========================================================================
       Reading Progress Bar
       ========================================================================== */

    const progressBar = document.getElementById('reading-progress');
    if (progressBar) {
        let ticking = false;
        const updateProgress = () => {
            const scrollTop = window.scrollY || document.documentElement.scrollTop;
            const docHeight = document.documentElement.scrollHeight - window.innerHeight;
            const ratio = docHeight > 0 ? Math.min(1, Math.max(0, scrollTop / docHeight)) : 0;
            progressBar.style.transform = `scaleX(${ratio})`;
            ticking = false;
        };
        window.addEventListener('scroll', () => {
            if (!ticking) {
                requestAnimationFrame(updateProgress);
                ticking = true;
            }
        }, { passive: true });
        window.addEventListener('resize', updateProgress, { passive: true });
        updateProgress();
    }

    /* ==========================================================================
       Optional Disqus Fallback (only when Ghost native comments are disabled)
       ========================================================================== */

    if (!document.getElementById('post-comments')) {
        const disqusEl = document.getElementById('disqus_thread');
        const shortname = (disqusEl && disqusEl.getAttribute('data-disqus-shortname')) ||
            (typeof window.disqus === 'string' ? window.disqus : '');

        if (!shortname || !disqusEl) {
            document.querySelectorAll('.post-comments-disqus').forEach((el) => {
                el.style.display = 'none';
            });
        } else if (!document.querySelector('script[data-disqus-embed]')) {
            const script = document.createElement('script');
            script.src = `https://${encodeURIComponent(shortname)}.disqus.com/embed.js`;
            script.async = true;
            script.setAttribute('data-disqus-embed', 'true');
            script.setAttribute('data-timestamp', String(Date.now()));
            document.body.appendChild(script);
        }
    }
});
