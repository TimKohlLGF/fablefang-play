// Original action curves for the Fablefang miniature rigs. Each weapon has
// separate anticipation, contact, recovery and weight-transfer parameters.
const BattleMotion=(()=>{
 const profiles={
  cleave:[.54,.8,1.05,.80,.24,.68],stab:[.34,.38,1.40,.17,.12,.42],
  jab:[.25,.25,1.18,.16,.08,.28],pounce:[.75,.13,1.13,.20,.88,.26],
  dive:[.40,.42,1.35,.27,.92,.44],ram:[.52,.18,1.58,.10,.04,.62],
  slam:[.89,.63,.88,.75,.30,.87],hammer:[1,.85,1.14,1.1,.42,.90],
  arrow:[.66,.08,.14,.12,.03,.35],spear:[.46,.21,.76,.26,.08,.50],
  bolt:[.45,.21,.12,.22,.02,.50],orb:[.92,.31,.16,.47,.12,.65],
  shard:[.62,.26,.19,.32,.16,.50],fire:[.46,.44,.28,.40,.22,.44],
  stone:[.88,.12,.15,.65,.07,.63]
 }
 const clamp=x=>Math.min(1,Math.max(0,x)),smooth=x=>{x=clamp(x);return x*x*(3-2*x)}
 function pose(weapon,t,release=.55,charge=false){
  const [wind,twist,thrust,roll,air,weight]=profiles[weapon]||profiles.jab
  const start=Math.min(.09,release*.42),contact=.78
  const gather=smooth((t-start)/Math.max(.02,release-start))
  const strike=smooth((t-release)/Math.max(.02,contact-release))
  const recover=smooth((t-contact)/(1-contact))
  const force=-gather*wind+strike*(wind+1)-recover
  const push=-gather*weight*.25+strike*(thrust+weight*.25)-recover*thrust
  const twistAmount=(-gather*.68+strike*1.68-recover)*twist
  const lift=air*Math.sin(Math.PI*clamp((t-release*.55)/Math.max(.1,contact-release*.55)))*(1-recover)
  return {force,forward:push*(charge?1.22:1),twist:twistAmount,roll:roll*force,air:lift,load:gather*(1-strike),recover,weight:weight*push,active:t>0&&t<1}
 }
 return {pose,profiles}
})()
