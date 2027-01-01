(() => {
  const synth = window.speechSynthesis;
  const listen = document.querySelector('#listen');
  const stop = document.querySelector('#stop');
  const bar = document.querySelector('.reading-bar');
  const status = document.querySelector('#speech-status');
  if (!synth || !window.SpeechSynthesisUtterance) {
    status.textContent = 'Read-aloud is unavailable in this browser.';
    return;
  }

  // MathML text alone loses fractions, exponents, and accents.
  const spokenMath = {
    '10−22': 'ten to the minus twenty-two', HI: 'H sub I',
    'ϕ0(t)': 'phi zero of t', 'f(t)': 'f of t',
    'ϕ¨0+3Hϕ˙0+mϕ2ϕ0=−∂Vint∂ϕ0,': 'Phi zero double dot, plus three H times phi zero dot, plus m sub phi squared times phi zero, equals minus the derivative of the interaction potential with respect to phi zero.',
    'f¨+3Hf˙+mϕ2f=−∂2Vint∂ϕ02f.': 'f double dot, plus three H times f dot, plus m sub phi squared times f, equals minus f times the second derivative of the interaction potential with respect to phi zero.',
    Vint: 'the interaction potential', 'ρϕ': 'rho phi', '𝒮DM': 'S sub D M',
    'ρϕ=12ϕ˙02+12mϕ2ϕ02': 'Rho phi equals one half times the square of phi zero dot, plus one half times m sub phi squared times phi zero squared.',
    '𝒮DM=−ϕ˙0f˙+mϕ2ϕ0fρϕ.': 'S sub D M equals the negative of the following sum, divided by rho phi. The sum is phi zero dot times f dot, plus m sub phi squared times phi zero times f.',
    'Vint=0': 'the interaction potential is zero', 'ϕ0': 'phi zero', f: 'f',
    'mϕt≫1': 'm sub phi times t is much greater than one',
    'a−3/2': 'a to the minus three halves', 'ρϕ∝a−3': 'rho phi is proportional to a to the minus three',
    '𝒮DM∝fi/ϕi': 'S sub D M is proportional to f sub i divided by phi sub i',
    'ΩDM≃0.26': 'omega dark matter is approximately zero point two six',
    'ϕi': 'phi sub i', 'mϕ': 'm sub phi', 'fi/ϕi': 'f sub i divided by phi sub i',
    'fi~HI/(2π)': 'f sub i is about H sub I divided by two pi',
    'HI≲1.7×107GeV(mϕ/eV)−1/4': 'H sub I is at most about one point seven times ten to the seventh gigaelectronvolts, times the mass in electronvolts raised to the minus one quarter power',
    'ϕ': 'phi', '−π/2': 'minus pi over two', 'cos(θ0−θ1)': 'cosine of theta zero minus theta one',
    'ϕosc': 'phi sub osc', 'θ0': 'theta zero', 'θ1': 'theta one',
    'θ0−θ1≈−π/2': 'theta zero minus theta one is approximately minus pi over two'
  };

  function narration() {
    const chunks = [];
    for (const section of document.querySelectorAll('article h1, article h2, article > p, figcaption, .equation, article aside')) {
      if (section.nextElementSibling?.tagName === 'OL') break;
      const copy = section.cloneNode(true);
      copy.querySelectorAll('sup a, a[href="#note-link"], .equation span').forEach(n => n.remove());
      copy.querySelectorAll('math').forEach(m => {
        const key = m.textContent.replace(/\s/g, '');
        m.replaceWith(spokenMath[key] ?? m.textContent);
      });
      const text = copy.textContent.replace(/(?:, adapted from)?\s*\[[\d, ]+\]/g, '')
        .replace(/Fig\.\s*/g, 'Figure ').replace(/c\.f\./gi, 'see')
        .replace(/\beV\b/g, 'electronvolt').replace(/\bDM\b/g, 'dark matter')
        .replace(/\(dark matter\)/g, '').replace(/\s+/g, ' ').trim();
      // Short utterances avoid long-speech timeouts on mobile browsers.
      for (let line of text.split(/(?<=[.!?])\s+/)) {
        while (line.length > 170) {
          const end = line.lastIndexOf(' ', 165);
          if (end < 1) break;
          chunks.push(line.slice(0, end));
          line = line.slice(end + 1);
        }
        if (line) chunks.push(line);
      }
    }
    return chunks;
  }

  let chunks, index = 0, offset = 0, current = null, paused = false;
  function update() {
    const playing = current !== null;
    bar.classList.toggle('active', playing || paused);
    listen.classList.toggle('playing', playing);
    listen.querySelector('span').textContent = playing ? 'Pause' : paused ? 'Resume' : 'Listen';
    stop.hidden = !playing && !paused;
  }
  function reset() {
    current = null;
    paused = false;
    index = 0;
    offset = 0;
    synth.cancel();
    update();
  }
  function speak() {
    if (index >= chunks.length) return reset();
    const start = offset;
    const speech = new SpeechSynthesisUtterance(chunks[index].slice(start));
    speech.onboundary = event => {
      if (current === speech && event.name === 'word' && event.charIndex < speech.text.length) {
        offset = start + event.charIndex;
      }
    };
    current = speech;
    speech.lang = 'en-US';
    speech.onend = () => {
      if (current !== speech) return;
      index++;
      offset = 0;
      speak();
    };
    speech.onerror = () => {
      if (current !== speech) return;
      reset();
      status.textContent = 'Could not start narration. Check your device’s English text-to-speech voice or try another browser.';
    };
    update();
    synth.speak(speech);
  }
  listen.hidden = false;
  listen.addEventListener('click', () => {
    status.textContent = '';
    if (current) {
      // Mobile engines may implement pause as cancel. Remember the current word or, without boundary events, the phrase.
      current = null;
      paused = true;
      synth.cancel();
      update();
    } else {
      chunks ??= narration();
      paused = false;
      speak();
    }
  });
  stop.addEventListener('click', () => { reset(); listen.focus(); });
  window.addEventListener('pagehide', reset);
})();
