const STEPS = [
  "Understand Customer Requirements", "Analyze the Problem", "Plan the Best Solution",
  "Develop and Implement", "Test and Deliver", "Provide Support",
];
const REASONS = [
  "Direct Communication", "Custom-Built Solutions", "Clean and Maintainable Code",
  "Focus on Business Requirements", "Long-Term Technical Support",
];

function Process() {
  return <>
    <style>{`
      .process,.process *{box-sizing:border-box}.process{padding:88px 24px;background:#f7faf2;color:#171717;scroll-margin-top:var(--nav-height,72px)}
      .process__container{width:100%;max-width:1152px;margin:auto}.process__eyebrow{margin:0 0 12px;color:#4d7c0f;font-size:.8rem;font-weight:800;letter-spacing:2px;text-transform:uppercase}
      .process__title{margin:0 0 36px;font-size:clamp(1.8rem,4vw,2.6rem);line-height:1.15;letter-spacing:-.04em}.process__steps{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:14px;margin:0;padding:0;list-style:none}
      .process__step{min-height:156px;padding:22px 18px;background:white;border:1px solid #e5eadc;border-radius:16px;box-shadow:0 8px 24px #17171708}.process__number{display:block;margin-bottom:18px;color:#4d7c0f;font-size:.85rem;font-weight:800}.process__step h3{margin:0;font-size:1.02rem;line-height:1.45}
      .process__why{margin-top:76px}.process__reasons{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:12px;margin:0;padding:0;list-style:none}.process__reason{padding:16px;border-left:3px solid #84cc16;background:white;font-size:.92rem;font-weight:650;line-height:1.5}
      @media(max-width:900px){.process__steps,.process__reasons{grid-template-columns:repeat(2,minmax(0,1fr))}}@media(max-width:560px){.process{padding:60px 20px}.process__steps,.process__reasons{grid-template-columns:1fr}.process__step{min-height:0}.process__why{margin-top:52px}}
    `}</style>
    <section id="how-i-work" className="process" aria-labelledby="process-title"><div className="process__container">
      <p className="process__eyebrow">How I Work</p><h2 id="process-title" className="process__title">A clear path from idea to delivery</h2>
      <ol className="process__steps">{STEPS.map((step,index)=><li className="process__step" key={step}><span className="process__number">0{index+1}</span><h3>{step}</h3></li>)}</ol>
      <div className="process__why" aria-labelledby="why-title"><p className="process__eyebrow">What you can expect</p><h2 id="why-title" className="process__title">Why Work With Me?</h2><ul className="process__reasons">{REASONS.map(reason=><li className="process__reason" key={reason}>{reason}</li>)}</ul></div>
    </div></section>
  </>;
}
export default Process;
