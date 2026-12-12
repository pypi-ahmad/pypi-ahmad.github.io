import{i as e,t}from"./jsx-runtime-Cx0BB4qO.js";import{t as n}from"./react-IDFlRUvQ.js";import{c as r,i,n as a,o,p as s,r as c,s as l,t as u}from"./Footer-FCgEpOea.js";import{n as d,r as f,t as p}from"./homePage-YlmVEh7L.js";import{t as m}from"./socialMedia-HEoc1It-.js";import{a as h,c as g,v as _}from"./index-Z1zGA-Fd.js";import{t as v}from"./ProjectCard-B5gmRT5e.js";var y=t();function b({theme:e}){var t;return(0,y.jsx)(`section`,{id:`greeting`,className:`greet-main`,"aria-labelledby":`home-title`,style:{background:a(e.heroGradient,e.heroPattern),border:`${e.panelBorderWidth} ${e.panelBorderStyle} ${e.borderSoft}`,borderRadius:e.heroRadius,boxShadow:c(`0 2px 8px ${e.shadowColor}`,e.panelGlow)},children:(0,y.jsxs)(`div`,{className:`hero-copy`,children:[(0,y.jsx)(`div`,{className:`hero-atmosphere`,"aria-hidden":`true`}),(0,y.jsx)(s.p,{...i(0,!0),className:`hero-eyebrow`,style:{color:e.secondaryText},children:f.hero.eyebrow}),(0,y.jsx)(`h1`,{id:`home-title`,className:`greeting-text`,style:{color:e.text,fontFamily:e.accentFontFamily,letterSpacing:e.accentLetterSpacing,transition:l},children:f.hero.title}),(0,y.jsx)(s.p,{...i(1,!0),className:`greeting-text-p`,style:{color:e.secondaryText,transition:l},children:f.hero.introduction}),(0,y.jsxs)(s.div,{...i(2,!0),className:`hero-actions`,children:[(0,y.jsx)(_,{className:`button`,to:`/contact`,style:{background:e.accentGradient,color:e.accentText,borderColor:e.borderColor,borderRadius:e.controlRadius,transition:o},children:`Contact me`}),(0,y.jsx)(`a`,{className:`button button-secondary`,href:`#professional-work`,style:{color:e.text,borderColor:e.borderSoft,borderRadius:e.controlRadius,transition:o},children:`View professional work`}),((t=m.github)==null?void 0:t.trim())&&(0,y.jsx)(`a`,{className:`button button-secondary`,href:m.github.trim(),style:{color:e.text,borderColor:e.borderSoft,borderRadius:e.controlRadius},children:`View GitHub profile`})]})]})})}var x=h.section`
  width: min(var(--container-max-width), calc(100% - (var(--page-gutter) * 2)));
  margin: 0 auto;
  padding-block-start: var(--section-spacing);
  text-align: start;
`,S=h(s.h2)`
  color: ${e=>e.theme.text};
  font-size: var(--section-title-size);
  margin: 0 0 var(--stack-lg);
  font-weight: bold;

  @media (max-width: 768px) {
    font-size: var(--section-title-size);
  }
`,C=h.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 24rem), 1fr));
  gap: var(--section-gap-tight);


`,w=h(_)`
  display: inline-flex;
  margin-top: 2rem;
  padding: 0.9rem 1.5rem;
  border-radius: ${e=>e.theme.controlRadius};
  background: ${e=>e.theme.accentGradient};
  color: ${e=>e.theme.accentText};
  font-weight: 700;
  text-decoration: none;

  &:hover {
    color: ${e=>e.theme.accentText};
    transform: translateY(-2px);
  }
`;function T({theme:e}){return(0,y.jsxs)(x,{id:`selected-work`,"aria-labelledby":`selected-work-title`,children:[(0,y.jsx)(S,{id:`selected-work-title`,theme:e,...i(),children:`Selected projects`}),(0,y.jsx)(C,{children:g.map((e,t)=>(0,y.jsx)(v,{repo:e,caseStudy:!0,revealIndex:t},e.id))}),(0,y.jsx)(w,{className:`motion-action`,theme:e,to:`/projects`,children:`View projects`})]})}var E=e(n(),1),D=h.section`
  width: min(var(--container-max-width), calc(100% - (var(--page-gutter) * 2)));
  margin: 0 auto;
  padding-block-start: var(--section-spacing);
`,O=h(s.div)`
  max-width: 820px;
  margin-bottom: 2rem;

  h2 {
    margin: 0 0 1rem;
    font-size: var(--section-title-size);
  }

  p {
    margin: 0;
    font-size: clamp(1.1rem, 2vw, 1.35rem);
    line-height: 1.7;
  }
`,k=h.div`
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 1rem;

  @media (max-width: 900px) {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  @media (max-width: 560px) {
    grid-template-columns: minmax(0, 1fr);
  }
`,A=h(s.article)`
  padding: 1.25rem;

  h3 {
    margin: 0 0 0.6rem;
    font-size: 1.05rem;
  }

  p {
    margin: 0;
    line-height: 1.55;
  }
`,j=h(s.div)`
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  gap: 2rem;
  align-items: center;
  margin-top: 2rem;
  padding: clamp(1.4rem, 4vw, 2.2rem);

  h2 {
    margin: 0 0 0.5rem;
    font-size: clamp(1.5rem, 3vw, 2rem);
  }

  p {
    max-width: 680px;
    margin: 0;
    line-height: 1.6;
  }

  @media (max-width: 700px) {
    align-items: flex-start;
    flex-direction: column;
  }
`,M=h(_)`
  flex: 0 1 auto;
  padding: 0.8rem 1.25rem;
  border-radius: ${e=>e.theme.controlRadius};
  background: ${e=>e.theme.accentGradient};
  color: ${e=>e.theme.accentText};
  font-weight: 700;
  text-decoration: none;

  &:focus-visible {
    outline: 2px solid var(--accent-solid);
    outline-offset: 3px;
  }
`;function N({theme:e}){return(0,y.jsxs)(D,{"aria-labelledby":`method-title`,children:[(0,y.jsxs)(O,{...i(),children:[(0,y.jsx)(`h2`,{id:`method-title`,style:{color:e.text},children:`How I work`}),(0,y.jsx)(`p`,{style:{color:e.secondaryText},children:f.method})]}),(0,y.jsx)(k,{children:f.workAreas.map((t,n)=>(0,E.createElement)(A,{...i(n),key:t.title,style:{background:a(e.cardBackgroundAlt,e.surfacePattern),border:`${e.panelBorderWidth} ${e.panelBorderStyle} ${e.borderSoft}`,borderRadius:e.surfaceRadius,boxShadow:c(`0 2px 8px ${e.shadowColor}`,e.panelGlow)}},(0,y.jsx)(`h3`,{style:{color:e.text},children:t.title}),(0,y.jsx)(`p`,{style:{color:e.secondaryText},children:t.description})))}),(0,y.jsxs)(j,{...i(),style:{background:a(e.accentSoft,e.surfacePattern),border:`${e.panelBorderWidth} ${e.panelBorderStyle} ${e.borderSoft}`,borderRadius:e.surfaceRadius},children:[(0,y.jsxs)(`div`,{children:[(0,y.jsx)(`h2`,{style:{color:e.text},children:f.closing.title}),(0,y.jsx)(`p`,{style:{color:e.secondaryText},children:f.closing.description})]}),(0,y.jsx)(M,{className:`motion-action`,theme:e,to:`/contact`,children:`Contact me`})]})]})}function P({theme:e}){return(0,y.jsxs)(`section`,{className:`metrics-section`,"aria-label":`Professional results`,style:{color:e.secondaryText},children:[(0,y.jsx)(`ul`,{className:`metrics-strip`,style:{background:e.evidenceSurface,borderColor:e.evidenceBorder},children:d.map(t=>(0,y.jsx)(`li`,{children:(0,y.jsxs)(_,{to:t.href,"aria-label":`${t.label}: ${t.value}. Read the project story.`,children:[(0,y.jsx)(`strong`,{style:{color:e.evidenceText},children:t.value}),(0,y.jsx)(`span`,{className:`metric-label`,style:{color:e.accentSolid},children:t.label}),(0,y.jsx)(`span`,{className:`metric-context`,style:{color:e.secondaryText},children:t.context})]})},t.label))}),(0,y.jsx)(`p`,{className:`metrics-disclosure`,children:`Reported team and system results from internal employer evaluations. Project stories explain the scope and my contributions.`})]})}function F({theme:e}){return(0,y.jsxs)(`section`,{id:`professional-work`,className:`professional-section`,"aria-labelledby":`professional-work-title`,style:{color:e.secondaryText},children:[(0,y.jsx)(`p`,{className:`professional-eyebrow`,style:{color:e.secondaryText},children:`Selected professional work`}),(0,y.jsx)(`h2`,{id:`professional-work-title`,style:{color:e.text},children:`Featured professional projects`}),(0,y.jsx)(`p`,{children:`Three projects spanning production machine learning, document AI, and agentic workflows.`}),(0,y.jsx)(_,{className:`professional-link`,to:`/experience`,children:`View all professional work`}),(0,y.jsx)(`div`,{className:`professional-grid`,children:p.map((t,n)=>(0,E.createElement)(s.article,{...i(n),key:t.id,"aria-labelledby":`professional-${t.id}`,style:{background:e.cardBackgroundAlt,borderColor:e.borderSoft}},(0,y.jsx)(`p`,{className:`professional-company`,children:t.company}),(0,y.jsx)(`h3`,{id:`professional-${t.id}`,style:{color:e.text},children:t.title}),(0,y.jsx)(`p`,{children:t.summary}),(0,y.jsx)(`h4`,{style:{color:e.text},children:`My contribution`}),(0,y.jsx)(`p`,{children:t.contribution}),(0,y.jsx)(_,{className:`professional-link`,to:`/experience#${t.id}`,"aria-label":`Read ${t.title} professional story`,children:`Read project story`})))})]})}function I(e){return(0,y.jsxs)(`div`,{children:[(0,y.jsx)(r,{}),(0,y.jsxs)(`main`,{id:`main-content`,children:[(0,y.jsx)(b,{theme:e.theme}),(0,y.jsx)(T,{theme:e.theme}),(0,y.jsx)(F,{theme:e.theme}),(0,y.jsx)(P,{theme:e.theme}),(0,y.jsx)(N,{theme:e.theme})]}),(0,y.jsx)(u,{theme:e.theme})]})}export{I as default};