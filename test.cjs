const fs = require("node:fs");
const assert = require("node:assert/strict");
const files = ["yard-ledger", "plank-plan", "margin-bench"];
const calculators = files.map((folder, k) => {
  const html = fs.readFileSync(folder + "/index.html", "utf8");
  assert(html.includes("const K=" + k + ","));
  const script = html.split("<script>")[1].split("</script>")[0];
  new Function(script);
  const code = script.slice(script.indexOf("function calc("), script.indexOf("const $="));
  return new Function(code + ";return calc")();
});
const calc = (k, input) => calculators[k](k, input);
function ck(a){if(!a)throw Error('Fail')};
let seed=4008; const r=n=>1+((seed=seed*16807%2147483647)%n);
for(let i=0;i<1000;i++){
let d={length:r(5000),width:r(5000),depth:r(900),bag:r(300),bagPrice:r(1000),bulkPrice:r(10000),delivery:r(15000)},t=calc(0,d),v=d.length*d.width*d.depth;
let options=[];for(let y=0;y<=Math.ceil(v/324000000);y++){let n=Math.ceil(Math.max(0,v-324000000*y)/(d.bag*120000));options.push(n*d.bagPrice+y*d.bulkPrice+(y?d.delivery:0))}ck(t.best===Math.min(...options));
d={count:r(10),waste:r(10000),reserve:(r(8)-1)*100,cover:r(4500),boxPrice:r(12000)};let a=0;
for(let j=0;j<d.count;j++){a+=(d['x'+j]=r(5000))*(d['y'+j]=r(5000))}
t=calc(1,d);let expect=Math.ceil(a*(10000+d.waste)/(d.cover*1000000))+d.reserve/100;ck(t.boxes===expect&&t.cost===expect*d.boxPrice);
d={fee:r(9998),product:r(10000),ship:r(3000),flat:r(100),discount:r(9999),price:r(60000)};d.goal=r(9999-d.fee);t=calc(2,d);let pay=Math.round(t.list*(10000-d.discount)/10000);ck(pay===t.raw);ck((pay-t.costs-Math.round(pay*d.fee/10000))*10000>=d.goal*pay);ck((t.list-1)*(10000-d.discount)<t.raw*10000);ck(t.profit===t.paid-t.costs-t.fees);
}
for(let [k,d] of [[2,{fee:1000,goal:9000}],[2,{fee:0,goal:0,product:0,ship:0,flat:0}],[0,{length:200000,width:200000,depth:12000}]]){let bad=false;try{calc(k,d)}catch{bad=true}ck(bad)}
console.log("3000 scenarios + 3 invalid cases passed");

