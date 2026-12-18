// Petit chien blanc inspiré de Cinnamoroll, dessiné en SVG et animé en CSS.
// Pas d'image distante : tout est vectoriel, léger et personnalisable.

let uid = 0

const eyesHappy = `
  <g class="cinn-eyes">
    <g class="cinn-eye"><ellipse cx="100" cy="94" rx="5.2" ry="7" fill="#4A3A52"/><circle cx="101.6" cy="91.5" r="1.8" fill="#fff"/></g>
    <g class="cinn-eye"><ellipse cx="140" cy="94" rx="5.2" ry="7" fill="#4A3A52"/><circle cx="141.6" cy="91.5" r="1.8" fill="#fff"/></g>
  </g>`

const eyesWink = `
  <g class="cinn-eyes">
    <g class="cinn-eye"><ellipse cx="100" cy="94" rx="5.2" ry="7" fill="#4A3A52"/><circle cx="101.6" cy="91.5" r="1.8" fill="#fff"/></g>
    <path d="M133 95 Q140 88 147 95" fill="none" stroke="#4A3A52" stroke-width="3.2" stroke-linecap="round"/>
  </g>`

const eyesCry = `
  <g class="cinn-eyes">
    <g class="cinn-eye"><path d="M94 89 Q100 98 106 89 Q100 84 94 89Z" fill="#4A3A52"/><path d="M134 89 Q140 98 146 89 Q140 84 134 89Z" fill="#4A3A52"/></g>
    <g class="cinn-tears">
      <ellipse class="tear tear-a" cx="99" cy="104" rx="3.4" ry="5.4" fill="#8FC7F5"/>
      <ellipse class="tear tear-b" cx="141" cy="104" rx="3.4" ry="5.4" fill="#8FC7F5"/>
    </g>
  </g>`

const mouthHappy = `
  <path d="M114 105 Q120 112 126 105" fill="none" stroke="#E4779E" stroke-width="2.8" stroke-linecap="round"/>
  <path d="M120 103 L120 106" stroke="#E4779E" stroke-width="2.4" stroke-linecap="round"/>`

const mouthCry = `<path d="M113 110 Q120 103 127 110" fill="none" stroke="#E4779E" stroke-width="2.8" stroke-linecap="round"/>`

const hat = `
  <g class="cinn-hat">
    <path d="M84 52 Q112 4 152 40 Q138 50 118 52 Q98 54 84 52Z" fill="#FF6B6B" stroke="#E85466" stroke-width="2.5"/>
    <path d="M82 51 Q120 40 157 45 Q163 47 160 53 Q120 63 82 58 Q78 56 82 51Z" fill="#FFF9FB" stroke="#F3D9E3" stroke-width="2"/>
    <circle cx="151" cy="27" r="9" fill="#FFF9FB" stroke="#F3D9E3" stroke-width="2"/>
    <path d="M90 48 Q112 26 132 32" fill="none" stroke="#FFA6A6" stroke-width="3" stroke-linecap="round" opacity=".5"/>
  </g>`

const scarf = `
  <g class="cinn-scarf">
    <path d="M84 142 Q120 158 156 142 Q158 154 150 159 Q120 170 90 159 Q82 154 84 142Z" fill="#FF6B9D" stroke="#E8558A" stroke-width="2.5"/>
    <path class="scarf-tail" d="M148 156 Q168 166 162 194 Q158 206 150 200 Q156 178 140 162Z" fill="#FF6B9D" stroke="#E8558A" stroke-width="2.5"/>
    <path d="M153 166 Q160 176 156 188" fill="none" stroke="#FFB6D0" stroke-width="2.5" stroke-linecap="round"/>
  </g>`

/**
 * @param {object} opts
 * @param {'happy'|'wink'|'cry'} opts.mood
 * @param {boolean} opts.hat  bonnet de Noël
 * @param {boolean} opts.scarf écharpe
 * @param {number} opts.size largeur en px
 */
export function cinnamoroll({
  size = 200,
  hat: withHat = false,
  scarf: withScarf = false,
  mood = 'happy',
  className = '',
  delay = 0,
  label = 'Petit chien blanc tout mignon'
} = {}) {
  const id = `cn${++uid}`
  const eyeMarkup = mood === 'cry' ? eyesCry : mood === 'wink' ? eyesWink : eyesHappy
  const mouthMarkup = mood === 'cry' ? mouthCry : mouthHappy

  return `<svg class="cinnamon ${className}" style="--cinn-delay:${delay}s" width="${size}" viewBox="0 0 240 230" role="img" aria-label="${label}" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <radialGradient id="${id}-glow" cx="50%" cy="45%" r="55%">
        <stop offset="0%" stop-color="#FFD6E7" stop-opacity=".75"/>
        <stop offset="100%" stop-color="#FFD6E7" stop-opacity="0"/>
      </radialGradient>
    </defs>
    <ellipse cx="120" cy="112" rx="112" ry="100" fill="url(#${id}-glow)"/>
    <g class="cinn-float">
      <g class="cinn-tail">
        <path d="M156 178 C196 174 208 142 190 132 C176 124 166 138 178 148" fill="#FFFDFE" stroke="#EBBDD0" stroke-width="3" stroke-linecap="round"/>
      </g>

      <g class="cinn-ear ear-left">
        <path d="M93 78 C62 62 26 34 14 48 C2 63 32 86 80 106 Z" fill="#FFFDFE" stroke="#EBBDD0" stroke-width="3" stroke-linejoin="round"/>
        <path d="M84 82 C59 68 35 50 27 57 C21 64 48 82 80 98 Z" fill="#FFD6E7" opacity=".9"/>
      </g>
      <g class="cinn-ear ear-right">
        <path d="M147 78 C178 62 214 34 226 48 C238 63 208 86 160 106 Z" fill="#FFFDFE" stroke="#EBBDD0" stroke-width="3" stroke-linejoin="round"/>
        <path d="M156 82 C181 68 205 50 213 57 C219 64 192 82 160 98 Z" fill="#FFD6E7" opacity=".9"/>
      </g>

      <g class="cinn-body">
        <ellipse cx="120" cy="178" rx="44" ry="35" fill="#FFFDFE" stroke="#EBBDD0" stroke-width="3"/>
        <ellipse class="paw paw-left" cx="91" cy="195" rx="12" ry="8" fill="#FFFDFE" stroke="#EBBDD0" stroke-width="2.5"/>
        <ellipse class="paw paw-right" cx="149" cy="195" rx="12" ry="8" fill="#FFFDFE" stroke="#EBBDD0" stroke-width="2.5"/>
        <ellipse cx="120" cy="185" rx="20" ry="14" fill="#FFF1F6"/>
      </g>

      ${withScarf ? scarf : ''}

      <g class="cinn-head">
        <ellipse cx="120" cy="96" rx="60" ry="50" fill="#FFFDFE" stroke="#EBBDD0" stroke-width="3"/>
        <ellipse cx="88" cy="108" rx="10" ry="6" fill="#FFB8CF" opacity=".85"/>
        <ellipse cx="152" cy="108" rx="10" ry="6" fill="#FFB8CF" opacity=".85"/>
        ${eyeMarkup}
        <path d="M116 102 Q120 98 124 102 Q120 106 116 102Z" fill="#E4779E"/>
        ${mouthMarkup}
        ${withHat ? hat : ''}
      </g>
    </g>
  </svg>`
}
