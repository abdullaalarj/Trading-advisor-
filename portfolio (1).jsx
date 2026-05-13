import { useState, useRef, useEffect } from "react";

const C = {
  bg:"#060910", surface:"#0d1117", surface2:"#161b22",
  border:"#21262d", border2:"#30363d",
  txt:"#f0f6fc", sub:"#8b949e", muted:"#6e7681",
  add:"#3fb950", hold:"#e3b341", reduce:"#f85149", watch:"#a371f7",
  blue:"#58a6ff", blue2:"#388bfd",
};
const AC = {ADD:C.add, HOLD:C.hold, REDUCE:C.reduce, WATCH:C.watch};
const sc = s => s>=80?C.add:s>=65?C.hold:C.reduce;

const H = [
  {t:"NVDA",n:"NVIDIA",s:"AI Chips",c:"Stock",a:"ADD",sc:93,p:222.47,ch:4.1,up:true,pe:"40.5x",
   th:"New 52wk high $227.16 today. Market cap $5.43T. NVIDIA and Intel confirmed working together on AI infrastructure. Earnings May 20 - $8.93 EPS expected. Nokia AI networking partnership announced.",
   rk:"CPI hotter than expected today - markets pulling back. Cerebras IPO is a potential competitor.",
   nw:"Robinhood May 13: $222.47, 52wk high $227.16. CPI came in hotter than expected - S&P 500 down on inflation jump. NVDA and Intel confirmed working together. Nokia AI networking powered by NVIDIA. Earnings May 20.",
   ni:"Strongly Bullish",f1:"$240-300",f3:"$330-430",f5:"$450-600",ol:"Very High",
   rc:"ADD. Still 21% below analyst avg target $270. Buy before May 20 earnings.",cu:"USD"},
  {t:"TSM",n:"Taiwan Semi",s:"AI Chips",c:"Stock",a:"ADD",sc:92,p:398.67,ch:0.3,up:true,pe:"24x",
   th:"Steady at $398. 72% pure foundry market share. Raised 2030 semiconductor spending estimate by 50%. Market could reach $1.5T by 2030.",
   rk:"Helium shortage supply chain risk. TSM in 90%+ of EM portfolios - crowded trade.",
   nw:"TSM steady. Semiconductor market could double to $1.5T by 2030 per Nasdaq. Helium crunch exposed AI supply chain weakest link. Copley Fund Research: TSM in 90%+ of emerging-market portfolios.",
   ni:"Strongly Bullish",f1:"$220-270",f3:"$280-370",f5:"$370-500",ol:"Very High",
   rc:"Add on any pullback. Best-value AI foundry at 24x P/E.",cu:"USD"},
  {t:"AMD",n:"Advanced Micro",s:"AI Chips",c:"Stock",a:"ADD",sc:94,p:436.63,ch:-4.7,up:false,pe:"36x",
   th:"$436.63 today, pulling back from $469 52wk high. BofA raised target to $500 from $450. Up 320% over 12 months. Q2 guided $11.2B (+46% YoY). AMD bets on MRVL via stake.",
   rk:"Cathie Wood and AMD insider selling. CPI-driven market pullback today.",
   nw:"Robinhood May 13: $436.63, 52wk high $469.22. BofA raised target to $500. AMD reported owning 65K shares of Marvell Technology. Cathie Wood and AMD insider both selling - Tip Ranks flags this. AMD downgraded by Wall Street today alongside Under Armour.",
   ni:"Bullish long-term - short-term pullback on CPI and insider selling news",f1:"$420-550",f3:"$560-760",f5:"$760-1100",ol:"Very High",
   rc:"ADD on this pullback. BofA $500 target. Healthy consolidation after 320% 12-month run.",cu:"USD"},
  {t:"INTC",n:"Intel",s:"Semiconductors",c:"Stock",a:"WATCH",sc:72,p:117.69,ch:-8.5,up:false,pe:"N/M",
   th:"$117.69 today, down 8.5% from $128 peak. Plunged as NVDA and INTC confirmed working together - market reacted negatively. Dan Niles says still undervalued and sees massive AI opportunity beyond NVDA GPU boom.",
   rk:"Stock plunged on NVDA partnership news - counterintuitive reaction. Analyst avg $61 far below current.",
   nw:"Robinhood May 13: $117.69, range $116.41-$125.75. Intel plunged as NVDA and INTC confirmed working together per TipRanks. Dan Niles says Intel is still undervalued and sees massive AI opportunity in agentic AI era. Chip stocks bleeding today per 24/7 Wall St.",
   ni:"Neutral - partnership with NVDA should be positive but market sold the news",f1:"$90-135",f3:"$100-160",f5:"$120-200",ol:"Medium-High",
   rc:"Watch. Sold off on good news - a potential buying opportunity below $120. Wait for $108-115 entry.",cu:"USD"},
  {t:"APP",n:"AppLovin",s:"AdTech",c:"Stock",a:"WATCH",sc:68,p:454.17,ch:0,up:true,pe:"44.7x",
   th:"Median analyst $647 (+44% upside). 26 Buy / 0 Sell. Verify Shariah compliance first.",
   rk:"Down 38% from ATH. Shariah compliance unverified.",
   nw:"BofA $705 target maintained. E-commerce pivot with 2,000 new advertisers. Q1 earnings pending.",
   ni:"Neutral",f1:"$500-705",f3:"$600-900",f5:"$800-1200",ol:"Medium-High",
   rc:"Watch. Verify Shariah compliance first. 44% upside to analyst consensus.",cu:"USD"},
  {t:"AMZN",n:"Amazon",s:"Cloud",c:"Stock",a:"ADD",sc:93,p:267.33,ch:-0.6,up:false,pe:"32x",
   th:"$267.33 today. Amazon grocery delivery now free on orders over $25 from Whole Foods. Supply chain services expanding. Just 3 companies drive 70% of S&P 500 2026 growth - AMZN is one.",
   rk:"FCF compressed from $200B CapEx. CPI-driven market pullback today.",
   nw:"Robinhood May 12: $267.33, 52wk range $196-$278.56. Amazon grocery delivery free on orders over $25 from Whole Foods, Amazon Fresh, and local retailers. Amazon Supply Chain Services expanding - UPS tumbling on the news. Just 3 companies drive 70% of S&P 500 2026 growth.",
   ni:"Bullish",f1:"$285-345",f3:"$390-510",f5:"$530-720",ol:"Very High",
   rc:"Strong ADD. Near 52wk high. Add on any dip below $260.",cu:"USD"},
  {t:"SHOP",n:"Shopify",s:"E-Commerce",c:"Stock",a:"HOLD",sc:72,p:107.78,ch:-15.3,up:false,pe:"~70x",
   th:"$107 post Q1 drop. Revenue $3.17B (+34%) beat. GAAP loss was non-recurring investment writedowns only.",
   rk:"GAAP loss still weighing on sentiment. Q2 FCF margin guided lower.",
   nw:"SHOP at $107 post 15% drop. Business fundamentals strong: GMV $101B (+35%), Adj EPS beat. Q2 guide $3.42B in line. Growth fueled by strategic investments per Simply Wall St.",
   ni:"Mixed - business strong, GAAP loss is non-recurring",f1:"$130-183",f3:"$180-260",f5:"$220-330",ol:"High",
   rc:"HOLD. Drop is overreaction to non-recurring writedowns. Consider adding at $100-110.",cu:"USD"},
  {t:"MA",n:"Mastercard",s:"Payments",c:"Stock",a:"ADD",sc:90,p:536.00,ch:0.2,up:true,pe:"32x",
   th:"5th consecutive beat. Zero Sell ratings. Avg target $649 (+21%). Visa record quarter confirms global payments strength.",
   rk:"Shareholder activist proposals. Nets Group divestiture.",
   nw:"MA steady at $536. Visa record Q2 confirmed payments sector strength. BVNK stablecoin active. CPI data today may affect rate outlook but payments sector defensive.",
   ni:"Strongly Bullish",f1:"$590-670",f3:"$710-860",f5:"$900-1100",ol:"Very High",
   rc:"Strong ADD. $536 vs $649 avg target = 21% upside.",cu:"USD"},
  {t:"LLY",n:"Eli Lilly",s:"Pharma",c:"Stock",a:"ADD",sc:93,p:1002.47,ch:1.3,up:true,pe:"34.8x",
   th:"LLY broke above $1,000 today. New Omvoh 4-year ulcerative colitis data released. FDA Commissioner resigned - new acting head appointed. Next earnings Aug 5.",
   rk:"Still 12% below $1,133 ATH. Novo Nordisk competition intensifying.",
   nw:"Investing.com May 13: $1,002.47, range $992-$1,009.50. LLY Omvoh new 4-year ulcerative colitis data released. FDA Commissioner Marty Makary resigned - Kyle Diamantas named acting head. Roche Alzheimer blood test cleared in Europe. Next earnings Aug 5.",
   ni:"Bullish",f1:"$1100-1344",f3:"$1300-1800",f5:"$1600-2500",ol:"Very High",
   rc:"Strong ADD. LLY just crossed $1,000. Still 20% below analyst avg target $1,210. Multi-year compounder.",cu:"USD"},
  {t:"IBM",n:"IBM",s:"Enterprise AI",c:"Stock",a:"HOLD",sc:56,p:213.34,ch:-4.6,up:false,pe:"22x",
   th:"$213.34 today - hitting new 52wk low $213.02. IBM Sovereign Core launched. FedRAMP secured. But stock keeps falling. Morgan Stanley: IBM role in corporate AI hard to displace.",
   rk:"New 52wk low today $213.02. CPI selloff adding pressure. RBC cut target to $300.",
   nw:"Robinhood May 13: $213.34, new 52wk low $213.02. IBM Sovereign Core launched at Think 2026. RBC cut target to $300 keeping Outperform. Morgan Stanley: IBM role in corporate AI getting harder to displace.",
   ni:"Neutral-Bearish - new 52wk low despite positive product news",f1:"$240-325",f3:"$265-365",f5:"$295-425",ol:"Medium",
   rc:"HOLD but monitor closely. New 52wk low at $213 is a warning sign. If breaks below $210, consider reducing.",cu:"USD"},
  {t:"TSLA",n:"Tesla",s:"EV/Robotics",c:"Stock",a:"WATCH",sc:62,p:424.78,ch:0.6,up:true,pe:"~345x",
   th:"$424.78 today. China AI is driving Tesla higher per Barron. Record Semi order from WattEV $100M. Grok losing ground to Anthropic Claude - Musk ecosystem risk.",
   rk:"Grok lost 50%+ of monthly downloads since January. 218K vehicle recall. JPMorgan 61% downside.",
   nw:"Robinhood May 12: $424.78, range $424-$447.80. Barron: China AI driving Tesla higher. Tesla surges on AI per 24/7 Wall St. Elon Musk Grok losing ground to Anthropic Claude - down 50%+ in monthly downloads.",
   ni:"Mixed - China AI tailwind vs Grok competitive loss",f1:"$380-500",f3:"$420-700",f5:"$500-950",ol:"High (speculative)",
   rc:"Watch. Rising on China AI narrative. Not for conservative profile at 345x P/E.",cu:"USD"},
  {t:"COKE",n:"Coca-Cola Cons.",s:"Beverages",c:"Stock",a:"REDUCE",sc:48,p:176.55,ch:-17.0,up:false,pe:"18x",
   th:"Down 13.4% after Q1 margin squeeze and Indianapolis glass plant expansion costs. No recovery catalyst.",
   rk:"Q1 margin squeeze. Revenue miss. Plant expansion costs weighing.",
   nw:"Simply Wall St: COKE down 13.4% after margin squeeze. Posting promising earnings but the good news does not stop there per Simply Wall St May 13. Parent KO at $80.50 today performing well.",
   ni:"Bearish",f1:"$155-210",f3:"$170-250",f5:"$195-300",ol:"Medium-Low",
   rc:"REDUCE. Sell on any bounce toward $185-190.",cu:"USD"},
  {t:"DIB",n:"Dubai Islamic Bank",s:"Islamic Banking",c:"Stock",a:"ADD",sc:76,p:7.45,ch:0,up:true,pe:"~9x",
   th:"Q1 beat. UBS target 10.30 AED (+38%). Mastercard partnership. UAE AI build-out.",
   rk:"UAE macro. Oil price linkage.",
   nw:"Q1 EPS 0.26 beat 0.24. UBS initiated at 10.30 AED. Mastercard cross-border partnership active.",
   ni:"Bullish",f1:"8.5-10.5 AED",f3:"10-13 AED",f5:"12-17 AED",ol:"Medium-High",
   rc:"Add. 28-38% upside to analyst targets.",cu:"AED"},
  {t:"SPUS",n:"SP Funds Sharia ETF",s:"Halal ETF",c:"ETF",a:"ADD",sc:89,p:null,ch:null,up:true,pe:"N/A",
   th:"LLY crossed $1,000. NVDA new ATH $227. AMD BofA target raised to $500. All top SPUS holdings at or near highs despite CPI selloff today.",
   rk:"CPI hotter than expected today causing market-wide pullback.",
   nw:"LLY broke $1,000. NVDA new 52wk high $227.16. BofA raised AMD target to $500. CPI came in hotter than expected - short-term volatility but SPUS fundamentals remain very strong.",
   ni:"Strongly Bullish",f1:"$68-85",f3:"$86-114",f5:"$108-152",ol:"Very High",
   rc:"Core holding. CPI pullback is a buying opportunity. Keep adding monthly.",cu:"USD"},
  {t:"HLAL",n:"Wahed Sharia ETF",s:"Halal ETF",c:"ETF",a:"HOLD",sc:81,p:null,ch:null,up:true,pe:"N/A",
   th:"LLY $1,000+, AMZN near ATH, AMD 320% YTD, INTC +500% from lows. All top HLAL holdings at or near highs.",
   rk:"Higher expense ratio. CPI-driven short-term volatility.",
   nw:"LLY broke $1,000 today. AMD BofA target raised to $500. INTC sold off on good news - temporary. All top HLAL holdings delivering.",
   ni:"Strongly Bullish",f1:"$52-65",f3:"$65-84",f5:"$80-110",ol:"High",
   rc:"Hold. Strong momentum. No action needed.",cu:"USD"},
];

const clean = str => {
  if (typeof str !== "string") return str;
  return str.replace(/[\u2018\u2019]/g,"'").replace(/[\u201C\u201D]/g,'"').replace(/[\u2013\u2014]/g,"-").replace(/\u2026/g,"...").replace(/\u00A0/g," ").replace(/[^\x00-\x7F]/g,"");
};

const baseHoldings = H.map(h=>({
  ticker:h.t, name:clean(h.n), sector:clean(h.s), cat:h.c,
  action:h.a, score:h.sc, price:h.p, chg:h.ch, pos:h.up, pe:clean(h.pe),
  thesis:clean(h.th), risk:clean(h.rk), news:clean(h.nw),
  newsImpact:clean(h.ni), f1y:clean(h.f1), f3y:clean(h.f3), f5y:clean(h.f5),
  outlook:clean(h.ol), rec:clean(h.rc), currency:h.cu,
}));

const EARNINGS = [
  {t:"NVDA", d:"May 20 - $8.93 EPS exp", hot:true},
  {t:"LLY",  d:"Crossed $1,000 today", hot:true},
  {t:"CPI",  d:"Hotter than expected", hot:true},
  {t:"CSCO", d:"May 14 tomorrow", hot:false},
];

const DCF = {
  NVDA:{fcf:61.7,sh:24.4,wacc:10,g1:45,g2:20,tg:4},
  TSM: {fcf:28.0,sh:25.9,wacc:9, g1:35,g2:18,tg:3.5},
  AMD: {fcf:4.7, sh:1.62,wacc:10,g1:35,g2:18,tg:3.5},
  INTC:{fcf:1.5, sh:4.29,wacc:11,g1:15,g2:12,tg:3},
  APP: {fcf:2.55,sh:0.34,wacc:11,g1:60,g2:28,tg:4},
  AMZN:{fcf:7.7, sh:10.8,wacc:9, g1:40,g2:20,tg:3.5},
  SHOP:{fcf:2.0, sh:1.27,wacc:10,g1:30,g2:20,tg:3.5},
  MA:  {fcf:12.5,sh:0.93,wacc:9, g1:12,g2:10,tg:3},
  LLY: {fcf:9.0, sh:0.95,wacc:8, g1:40,g2:22,tg:3.5},
  IBM: {fcf:8.5, sh:0.91,wacc:9, g1:5, g2:4, tg:2.5},
  TSLA:{fcf:2.6, sh:3.21,wacc:11,g1:20,g2:25,tg:4},
  COKE:{fcf:0.8, sh:0.05,wacc:8, g1:5, g2:4, tg:2.5},
};

const WATCH_DATA = {
  GOOGL:{price:"--",target:"$412",upside:"+7%",consensus:"Strong Buy",buyRange:"$350-380",shariah:"Verify Shariah",note:"Q1 beat: Cloud +63%, EPS $5.11. CapEx raised to $190B. Verify Shariah compliance (advertising model)."},
  AVGO: {price:"--",target:"$465",upside:"+12%",consensus:"Strong Buy",buyRange:"$390-420",shariah:"Shariah OK",note:"Meta extended partnership through 2029. OpenAI joined as 6th XPU customer."},
  MU:   {price:"--",target:"$852 bull",upside:"700% from lows",consensus:"Strong Buy",buyRange:"$650-720",shariah:"Shariah OK",note:"Up 700%+ from lows. Memory is a strategic asset in the AI era."},
  JNJ:  {price:"--",target:"$251",upside:"+11%",consensus:"Buy 13/11/1",buyRange:"$210-225",shariah:"Shariah OK",note:"Q1 beat - rev $24.06B, raised FY outlook to $100.3B. UK talc case ongoing."},
  AMD:  {price:"--",target:"$463 ATH",upside:"+112% YTD",consensus:"Strong Buy",buyRange:"$400-430",shariah:"Shariah OK",note:"HLAL 1.76%. Q1 beat: rev $10.3B (+38%), Data Center $5.8B (+57%)."},
  INTC: {price:"--",target:"$61 analyst avg",upside:"analyst avg below price",consensus:"Watch only",buyRange:"$100-110",shariah:"Shariah OK",note:"HLAL 1.28%. Apple and Google fab deal confirmed. Wait for pullback."},
  CSCO: {price:"--",target:"$88",upside:"~flat",consensus:"Buy 16 analysts",buyRange:"$82-90",shariah:"Shariah OK",note:"HLAL 1.12%. AI networking pivot. Splunk acquisition. Earnings May 14."},
  CVX:  {price:"--",target:"$220",upside:"+15%",consensus:"Buy",buyRange:"$175-190",shariah:"Shariah OK",note:"HLAL 1.10%. UBS raised target to $220. Dividend yield 3.6%."},
  PG:   {price:"--",target:"$163",upside:"+11%",consensus:"Buy 14/0",buyRange:"$138-148",shariah:"Shariah OK",note:"HLAL 1.08%. UBS raised to $172. Q3 FY2026 sales $21.2B. Dividend yield 2.9%."},
  LRCX: {price:"--",target:"$261",upside:"+2%",consensus:"Strong Buy 25/0",buyRange:"$230-255",shariah:"Shariah OK",note:"HLAL 0.99%. Record Q3 revenue. AI and memory chip equipment demand."},
};

// ── LIVE PRICE FETCHING via Claude API ───────────────────
async function fetchLivePrices(tickers) {
  const stockTickers = tickers.filter(t => !["SPUS","HLAL"].includes(t));
  const etfTickers = ["SPUS","HLAL"];

  const prompt = `Search for today's current stock prices for these tickers: ${[...stockTickers,...etfTickers].join(", ")}.

Return ONLY a valid JSON object. No explanation, no markdown, no preamble.
Format:
{
  "NVDA": {"price": 221.50, "changePercent": 1.23},
  "TSM": {"price": 398.00, "changePercent": -0.5},
  ...
}
- price: current price as a number
- changePercent: today's percent change as a number (positive or negative)
- For DIB use AED price
- For ETFs (SPUS, HLAL) include their current NAV/price`;

  const res = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      model: "claude-sonnet-4-20250514",
      max_tokens: 1500,
      tools: [{ type: "web_search_20250305", name: "web_search" }],
      system: "You are a financial data assistant. Use web search to find current stock prices, then return ONLY a valid JSON object with no markdown, no preamble, no explanation whatsoever.",
      messages: [{ role: "user", content: prompt }]
    })
  });

  const data = await res.json();
  const textBlock = data.content?.find(b => b.type === "text");
  if (!textBlock?.text) throw new Error("No text block");

  let raw = textBlock.text.trim();
  // Strip any markdown fences
  raw = raw.replace(/```json\s*/g,"").replace(/```\s*/g,"").trim();
  // Extract just the JSON object if there's surrounding text
  const match = raw.match(/\{[\s\S]*\}/);
  if (!match) throw new Error("No JSON object found");
  return JSON.parse(match[0]);
}

// ── DCF PANEL ─────────────────────────────────────────────
function DCFPanel({ticker, price}) {
  const b = DCF[ticker];
  const isETF = !b;
  const isAED = ticker === "DIB";
  const ok = b && price && !isNaN(price) && price > 0 && !isAED;
  const [wacc,setWacc] = useState(b?.wacc||10);
  const [g1,setG1] = useState(b?.g1||20);
  const [g2,setG2] = useState(b?.g2||10);
  const [tg,setTg] = useState(b?.tg||3);
  const [fcf,setFcf] = useState(b?.fcf||1);

  const calc = () => {
    if (!ok) return null;
    const w=wacc/100,r1=g1/100,r2=g2/100,rt=tg/100;
    if (w<=rt) return null;
    let pv=0,f=fcf;
    for(let i=1;i<=3;i++){f*=(1+r1);pv+=f/Math.pow(1+w,i);}
    for(let i=4;i<=5;i++){f*=(1+r2);pv+=f/Math.pow(1+w,i);}
    const tv=(f*(1+rt)/(w-rt))/Math.pow(1+w,5);
    const iv=(pv+tv)/b.sh;
    const pct=((iv-price)/price*100).toFixed(0);
    return{iv:iv.toFixed(0),pct,color:iv>price?C.add:C.reduce,label:iv>price?"UNDERVALUED":"OVERVALUED"};
  };
  const res=calc();

  if(!ok) return(
    <div style={{padding:"14px",background:C.surface2,borderRadius:"10px",fontSize:"12px",color:C.sub,textAlign:"center"}}>
      {isAED?"DCF skipped - DIB is priced in AED.":isETF?"ETF - valued by NAV, not DCF.":"No valid price for DCF."}
    </div>
  );
  return(
    <div style={{background:C.surface2,borderRadius:"12px",padding:"14px"}}>
      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:"10px",marginBottom:"14px"}}>
        {[
          {l:"Base FCF ($B)",v:fcf,s:setFcf,min:0.1,max:200,step:0.5},
          {l:"WACC %",v:wacc,s:setWacc,min:6,max:18,step:0.5},
          {l:"Yr 1-3 Growth %",v:g1,s:setG1,min:0,max:100,step:1},
          {l:"Yr 4-5 Growth %",v:g2,s:setG2,min:0,max:60,step:1},
          {l:"Terminal Growth %",v:tg,s:setTg,min:1,max:5.9,step:0.25},
        ].map(inp=>(
          <div key={inp.l}>
            <div style={{display:"flex",justifyContent:"space-between",marginBottom:"3px"}}>
              <span style={{fontSize:"11px",color:C.sub}}>{inp.l}</span>
              <span style={{fontSize:"11px",fontWeight:700,color:C.blue}}>{inp.v}</span>
            </div>
            <input type="range" min={inp.min} max={inp.max} step={inp.step} value={inp.v}
              onChange={e=>inp.s(parseFloat(e.target.value))}
              style={{width:"100%",accentColor:C.blue,cursor:"pointer"}}/>
          </div>
        ))}
      </div>
      {res?(
        <div style={{background:C.bg,borderRadius:"10px",padding:"14px",textAlign:"center"}}>
          <div style={{fontSize:"11px",color:C.sub,marginBottom:"4px"}}>Intrinsic Value vs ${price}</div>
          <div style={{fontSize:"32px",fontWeight:900,color:res.color}}>${res.iv}</div>
          <div style={{fontSize:"13px",fontWeight:700,color:res.color}}>{res.label} {res.pct>0?"+":""}{res.pct}%</div>
          <div style={{fontSize:"10px",color:C.muted,marginTop:"6px"}}>Illustrative only. Not financial advice.</div>
        </div>
      ):(
        <div style={{background:C.hold+"22",border:`1px solid ${C.hold}`,borderRadius:"8px",padding:"10px",textAlign:"center",fontSize:"12px",color:C.hold}}>WACC must exceed terminal growth rate.</div>
      )}
    </div>
  );
}

// ── DETAIL SHEET ──────────────────────────────────────────
function DetailSheet({h,onClose}) {
  const [dt,setDt]=useState("overview");
  const color=AC[h.action];
  const dtabs=["overview","news","forecast","dcf"];
  const impC=h.newsImpact.startsWith("Strong")||h.newsImpact.startsWith("Bull")?C.add:h.newsImpact.startsWith("Bear")?C.reduce:C.hold;

  const fmtPrice = () => {
    if (!h.price) return h.cat==="ETF"?"NAV":"--";
    if (h.currency==="AED") return h.price.toFixed(2)+" AED";
    return "$"+h.price.toLocaleString("en-US",{minimumFractionDigits:2,maximumFractionDigits:2});
  };

  return(
    <div style={{position:"fixed",inset:0,zIndex:1000,background:"rgba(6,9,16,0.85)",display:"flex",flexDirection:"column",justifyContent:"flex-end"}} onClick={onClose}>
      <div style={{background:C.surface,borderRadius:"20px 20px 0 0",maxHeight:"85vh",display:"flex",flexDirection:"column"}} onClick={e=>e.stopPropagation()}>
        <div style={{padding:"16px 18px 0",borderBottom:`1px solid ${C.border2}`}}>
          <div style={{width:"36px",height:"4px",background:C.border2,borderRadius:"2px",margin:"0 auto 14px"}}/>
          <div style={{display:"flex",alignItems:"center",gap:"12px",marginBottom:"14px"}}>
            <div style={{background:color+"22",border:`2px solid ${color}`,borderRadius:"12px",padding:"8px 14px"}}>
              <div style={{fontSize:"20px",fontWeight:900,color:color}}>{h.ticker}</div>
            </div>
            <div style={{flex:1}}>
              <div style={{fontSize:"16px",fontWeight:700,color:C.txt}}>{h.name}</div>
              <div style={{fontSize:"12px",color:C.sub}}>{h.sector} - {h.cat}</div>
            </div>
            <div style={{textAlign:"right"}}>
              <div style={{fontSize:"22px",fontWeight:800,color:C.txt}}>{fmtPrice()}</div>
              {h.chg!==null&&h.chg!==undefined&&(
                <div style={{fontSize:"13px",fontWeight:600,color:h.pos?C.add:C.reduce}}>
                  {h.pos?"+":""}{typeof h.chg==="number"?h.chg.toFixed(2):h.chg}%
                </div>
              )}
            </div>
          </div>
          <div style={{display:"flex",gap:"8px",marginBottom:"14px"}}>
            <div style={{background:color,borderRadius:"10px",padding:"10px",flex:1,textAlign:"center"}}>
              <div style={{fontSize:"16px",fontWeight:900,color:"#fff"}}>{h.action}</div>
              <div style={{fontSize:"10px",color:"rgba(255,255,255,0.8)"}}>Signal</div>
            </div>
            <div style={{background:C.surface2,border:`1px solid ${C.border2}`,borderRadius:"10px",padding:"10px",flex:1,textAlign:"center"}}>
              <div style={{fontSize:"16px",fontWeight:900,color:sc(h.score)}}>{h.score}/100</div>
              <div style={{fontSize:"10px",color:C.sub}}>Score</div>
            </div>
            <div style={{background:C.surface2,border:`1px solid ${C.border2}`,borderRadius:"10px",padding:"10px",flex:1,textAlign:"center"}}>
              <div style={{fontSize:"14px",fontWeight:700,color:C.blue}}>{h.pe}</div>
              <div style={{fontSize:"10px",color:C.sub}}>P/E</div>
            </div>
          </div>
          <div style={{display:"flex",gap:"2px"}}>
            {dtabs.map(t=>(
              <button key={t} onClick={()=>setDt(t)}
                style={{flex:1,padding:"8px 4px",background:dt===t?C.blue2:"transparent",color:dt===t?"#fff":C.sub,border:"none",borderRadius:"8px 8px 0 0",cursor:"pointer",fontSize:"11px",fontWeight:dt===t?700:500}}>
                {t==="dcf"?"DCF":t[0].toUpperCase()+t.slice(1)}
              </button>
            ))}
          </div>
        </div>
        <div style={{overflowY:"auto",flex:1,padding:"16px",background:C.bg,display:"flex",flexDirection:"column",gap:"10px"}}>
          {dt==="overview"&&<>
            <div style={{background:C.surface2,border:`1px solid ${C.border2}`,borderRadius:"12px",padding:"14px"}}>
              <div style={{fontSize:"11px",color:C.blue,fontWeight:700,marginBottom:"6px"}}>THESIS</div>
              <div style={{fontSize:"13px",color:C.txt,lineHeight:1.7}}>{h.thesis}</div>
            </div>
            <div style={{background:C.surface2,border:`1px solid ${C.border2}`,borderRadius:"12px",padding:"14px"}}>
              <div style={{fontSize:"11px",color:C.reduce,fontWeight:700,marginBottom:"6px"}}>KEY RISKS</div>
              <div style={{fontSize:"13px",color:C.sub,lineHeight:1.7}}>{h.risk}</div>
            </div>
            <div style={{background:C.surface2,border:`1px solid ${color}44`,borderRadius:"12px",padding:"14px"}}>
              <div style={{fontSize:"11px",color:color,fontWeight:700,marginBottom:"6px"}}>RECOMMENDATION</div>
              <div style={{fontSize:"13px",color:C.txt,lineHeight:1.7}}>{h.rec}</div>
            </div>
          </>}
          {dt==="news"&&<>
            <div style={{background:C.surface2,border:`1px solid ${C.border2}`,borderRadius:"12px",padding:"14px"}}>
              <div style={{fontSize:"13px",color:C.txt,lineHeight:1.8}}>{h.news}</div>
            </div>
            <div style={{background:impC+"18",border:`1px solid ${impC}55`,borderRadius:"12px",padding:"14px",textAlign:"center"}}>
              <div style={{fontSize:"12px",color:C.sub,marginBottom:"4px"}}>Market Impact</div>
              <div style={{fontSize:"16px",fontWeight:700,color:impC}}>{h.newsImpact}</div>
            </div>
          </>}
          {dt==="forecast"&&<>
            {[{l:"1 Year",v:h.f1y,e:"📅"},{l:"3 Years",v:h.f3y,e:"📆"},{l:"5 Years",v:h.f5y,e:"🗓"}].map(f=>(
              <div key={f.l} style={{background:C.surface2,border:`1px solid ${C.border2}`,borderRadius:"12px",padding:"16px",display:"flex",alignItems:"center",gap:"12px"}}>
                <div style={{fontSize:"24px"}}>{f.e}</div>
                <div style={{flex:1}}>
                  <div style={{fontSize:"12px",color:C.sub}}>{f.l} Forecast</div>
                  <div style={{fontSize:"20px",fontWeight:800,color:C.watch}}>{f.v}</div>
                </div>
              </div>
            ))}
            <div style={{background:C.surface2,border:`1px solid ${C.border2}`,borderRadius:"12px",padding:"14px",textAlign:"center"}}>
              <div style={{fontSize:"12px",color:C.sub,marginBottom:"4px"}}>Long-Term Outlook</div>
              <div style={{fontSize:"16px",fontWeight:700,color:sc(h.score)}}>{h.outlook}</div>
            </div>
          </>}
          {dt==="dcf"&&<DCFPanel ticker={h.ticker} price={h.price}/>}
        </div>
        <div style={{padding:"14px",borderTop:`1px solid ${C.border2}`,background:C.surface}}>
          <button onClick={onClose} style={{width:"100%",background:C.surface2,border:`1px solid ${C.border2}`,borderRadius:"12px",padding:"13px",color:C.sub,fontSize:"14px",fontWeight:600,cursor:"pointer"}}>Close</button>
        </div>
      </div>
    </div>
  );
}

// ── PORTFOLIO TAB ─────────────────────────────────────────
function PortfolioTab({holdings, priceStatus, lastUpdated, onRefresh}) {
  const [filter,setFilter]=useState("All");
  const [selected,setSelected]=useState(null);
  const counts={ADD:0,HOLD:0,REDUCE:0,WATCH:0};
  holdings.forEach(h=>counts[h.action]++);
  const filtered=filter==="All"?holdings:holdings.filter(h=>h.action===filter);

  const fmtPrice = (h) => {
    if (h.price===null||h.price===undefined) return h.cat==="ETF"?"NAV":"--";
    if (h.currency==="AED") return h.price.toFixed(2)+" AED";
    return "$"+h.price.toLocaleString("en-US",{minimumFractionDigits:2,maximumFractionDigits:2});
  };

  const statusColor = priceStatus==="done"?C.add:priceStatus==="loading"?C.blue:priceStatus==="error"?C.reduce:C.muted;
  const statusText = priceStatus==="done"?`Live — ${lastUpdated}`:priceStatus==="loading"?"Fetching live prices...":priceStatus==="error"?"Fetch failed — cached prices":"Prices from May 13";

  return(
    <div>
      {selected&&<DetailSheet h={selected} onClose={()=>setSelected(null)}/>}

      <div style={{background:C.surface,border:`1px solid ${C.border}`,borderRadius:"12px",padding:"10px 14px",marginBottom:"14px",display:"flex",alignItems:"center",justifyContent:"space-between"}}>
        <div style={{display:"flex",alignItems:"center",gap:"8px"}}>
          <div style={{width:"7px",height:"7px",borderRadius:"50%",background:statusColor,boxShadow:priceStatus==="loading"?`0 0 6px ${statusColor}`:"none",animation:priceStatus==="loading"?"blink 1s infinite":"none"}}/>
          <span style={{fontSize:"12px",color:statusColor}}>{statusText}</span>
        </div>
        <button onClick={onRefresh} disabled={priceStatus==="loading"}
          style={{background:priceStatus==="loading"?"transparent":`linear-gradient(135deg,${C.blue2},${C.blue})`,border:priceStatus==="loading"?`1px solid ${C.border2}`:"none",borderRadius:"8px",padding:"5px 12px",color:priceStatus==="loading"?C.muted:"#fff",fontSize:"11px",fontWeight:700,cursor:priceStatus==="loading"?"not-allowed":"pointer",transition:"all 0.2s"}}>
          {priceStatus==="loading"?"...":"↻ Refresh"}
        </button>
      </div>

      <div style={{display:"flex",gap:"8px",marginBottom:"18px",overflowX:"auto",paddingBottom:"4px"}}>
        {["All",...Object.keys(counts)].map(f=>{
          const c=f==="All"?C.blue:AC[f];
          const cnt=f==="All"?holdings.length:counts[f];
          return(
            <button key={f} onClick={()=>setFilter(f)}
              style={{flexShrink:0,padding:"8px 14px",borderRadius:"20px",border:`1.5px solid ${filter===f?c:c+"44"}`,background:filter===f?c+"28":"transparent",color:filter===f?c:C.sub,cursor:"pointer",fontSize:"13px",fontWeight:600,display:"flex",alignItems:"center",gap:"6px"}}>
              {f}<span style={{background:filter===f?c:C.surface2,color:filter===f?"#fff":C.sub,borderRadius:"10px",padding:"1px 7px",fontSize:"11px",fontWeight:700}}>{cnt}</span>
            </button>
          );
        })}
      </div>

      <div style={{display:"flex",flexDirection:"column",gap:"10px"}}>
        {filtered.map(h=>{
          const c=AC[h.action];
          return(
            <div key={h.ticker} onClick={()=>setSelected(h)}
              style={{background:C.surface,border:`1px solid ${C.border}`,borderRadius:"16px",padding:"16px",cursor:"pointer",transition:"border-color 0.15s"}}
              onMouseEnter={e=>e.currentTarget.style.borderColor=c}
              onMouseLeave={e=>e.currentTarget.style.borderColor=C.border}>
              <div style={{display:"flex",alignItems:"center",gap:"12px"}}>
                <div style={{background:c+"20",border:`1.5px solid ${c}66`,borderRadius:"10px",padding:"8px 10px",minWidth:"52px",textAlign:"center",flexShrink:0}}>
                  <div style={{fontSize:"12px",fontWeight:800,color:c}}>{h.ticker}</div>
                  <div style={{fontSize:"9px",color:C.muted,marginTop:"1px"}}>{h.cat}</div>
                </div>
                <div style={{flex:1,minWidth:0}}>
                  <div style={{fontSize:"14px",fontWeight:600,color:C.txt,whiteSpace:"nowrap",overflow:"hidden",textOverflow:"ellipsis"}}>{h.name}</div>
                  <div style={{fontSize:"11px",color:C.sub}}>{h.sector}</div>
                </div>
                <div style={{textAlign:"right",flexShrink:0}}>
                  <div style={{fontSize:"16px",fontWeight:700,color:priceStatus==="loading"?C.muted:C.txt}}>{fmtPrice(h)}</div>
                  {h.chg!==null&&h.chg!==undefined&&(
                    <div style={{fontSize:"12px",fontWeight:600,color:h.pos?C.add:C.reduce}}>
                      {h.pos?"+":""}{typeof h.chg==="number"?h.chg.toFixed(2):h.chg}%
                    </div>
                  )}
                </div>
              </div>
              <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginTop:"10px",paddingTop:"10px",borderTop:`1px solid ${C.border}`}}>
                <div style={{fontSize:"11px",color:C.sub,flex:1,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap",paddingRight:"8px"}}>{h.thesis.split(".")[0]}.</div>
                <div style={{display:"flex",alignItems:"center",gap:"8px",flexShrink:0}}>
                  <span style={{fontSize:"11px",color:sc(h.score),fontWeight:700}}>{h.score}</span>
                  <span style={{background:c,borderRadius:"8px",padding:"4px 10px",fontSize:"11px",fontWeight:700,color:"#fff"}}>{h.action}</span>
                  <span style={{color:C.muted,fontSize:"16px"}}>›</span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
      <style>{`@keyframes blink{0%,100%{opacity:1}50%{opacity:0.3}}`}</style>
    </div>
  );
}

// ── INSIGHTS TAB ──────────────────────────────────────────
function InsightsTab({holdings}) {
  const avg=Math.round(holdings.reduce((a,b)=>a+b.score,0)/holdings.length);
  const adds=holdings.filter(h=>h.action==="ADD").length;
  const sectors={};
  holdings.forEach(h=>{sectors[h.sector]=(sectors[h.sector]||0)+1;});
  const top=Object.entries(sectors).sort((a,b)=>b[1]-a[1])[0];
  return(
    <div style={{display:"flex",flexDirection:"column",gap:"14px"}}>
      <div style={{background:C.surface,border:`1px solid ${C.border2}`,borderRadius:"20px",padding:"24px",textAlign:"center"}}>
        <svg width="120" height="120" viewBox="0 0 120 120" style={{marginBottom:"10px"}}>
          <circle cx="60" cy="60" r="50" fill="none" stroke={C.border2} strokeWidth="10"/>
          <circle cx="60" cy="60" r="50" fill="none" stroke={C.blue} strokeWidth="10"
            strokeDasharray={`${2*Math.PI*50*avg/100} ${2*Math.PI*50}`}
            strokeDashoffset={2*Math.PI*50*0.25} strokeLinecap="round"/>
          <text x="60" y="56" textAnchor="middle" fill={C.txt} fontSize="22" fontWeight="900">{avg}</text>
          <text x="60" y="70" textAnchor="middle" fill={C.sub} fontSize="10">/100</text>
        </svg>
        <div style={{fontSize:"16px",fontWeight:700,color:C.txt}}>Portfolio Score</div>
        <div style={{fontSize:"12px",color:C.sub,marginTop:"4px"}}>Conservative - Shariah-Compliant - {holdings.length} Holdings</div>
      </div>
      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:"10px"}}>
        {[
          {l:"ADD Signals",v:adds,sub:"positions to buy now",c:C.add},
          {l:"Top Sector",v:top[0],sub:`${top[1]} holdings`,c:C.blue},
          {l:"Invested",v:"~$10K",sub:"starting base",c:C.hold},
          {l:"Monthly",v:"$750",sub:"avg contribution",c:C.watch},
        ].map(s=>(
          <div key={s.l} style={{background:C.surface,border:`1px solid ${C.border}`,borderRadius:"14px",padding:"16px"}}>
            <div style={{fontSize:"20px",fontWeight:800,color:s.c}}>{s.v}</div>
            <div style={{fontSize:"12px",color:C.txt,fontWeight:600,marginTop:"2px"}}>{s.l}</div>
            <div style={{fontSize:"11px",color:C.sub}}>{s.sub}</div>
          </div>
        ))}
      </div>
      <div style={{background:C.surface,border:`1px solid ${C.border}`,borderRadius:"16px",padding:"20px"}}>
        <div style={{fontSize:"14px",fontWeight:700,color:C.txt,marginBottom:"4px"}}>Growth Projection</div>
        <div style={{fontSize:"12px",color:C.sub,marginBottom:"16px"}}>$10K start + $750/month contributions</div>
        {[
          {yr:"1 Year",bear:"$19.7K",base:"$20.7K",bull:"$21.9K"},
          {yr:"3 Years",bear:"$40K",base:"$46K",bull:"$53K"},
          {yr:"5 Years",bear:"$62K",base:"$77K",bull:"$95K"},
          {yr:"10 Years",bear:"$129K",base:"$180K",bull:"$251K"},
        ].map(p=>(
          <div key={p.yr} style={{marginBottom:"12px"}}>
            <div style={{fontSize:"12px",color:C.sub,marginBottom:"6px",fontWeight:600}}>{p.yr}</div>
            <div style={{display:"flex",gap:"6px"}}>
              {[{l:"Bear 5%",v:p.bear,c:C.reduce},{l:"Base 10%",v:p.base,c:C.hold},{l:"Bull 15%",v:p.bull,c:C.add}].map(s=>(
                <div key={s.l} style={{flex:1,background:s.c+"18",border:`1px solid ${s.c}44`,borderRadius:"10px",padding:"8px",textAlign:"center"}}>
                  <div style={{fontSize:"10px",color:s.c,marginBottom:"2px",fontWeight:600}}>{s.l}</div>
                  <div style={{fontSize:"13px",fontWeight:700,color:C.txt}}>{s.v}</div>
                </div>
              ))}
            </div>
          </div>
        ))}
        <div style={{fontSize:"10px",color:C.muted,marginTop:"4px"}}>Illustrative only. Not financial advice.</div>
      </div>
      <div style={{background:C.surface,border:`1px solid ${C.border}`,borderRadius:"16px",padding:"20px"}}>
        <div style={{fontSize:"14px",fontWeight:700,color:C.txt,marginBottom:"14px"}}>Monthly Strategy ($750)</div>
        {[
          {pct:"50%",dest:"SPUS",why:"Core Shariah ETF - add every month",c:C.add},
          {pct:"20%",dest:"NVDA or AMZN",why:"AI infrastructure plays",c:C.blue},
          {pct:"15%",dest:"MA",why:"Defensive compounder",c:C.hold},
          {pct:"10%",dest:"DIB",why:"Islamic banking + 38% upside",c:C.watch},
          {pct:"5%",dest:"SHOP",why:"Opportunistic add at lows",c:C.sub},
        ].map((r,i)=>(
          <div key={r.dest} style={{display:"flex",alignItems:"center",gap:"12px",padding:"10px 0",borderBottom:i<4?`1px solid ${C.border}`:"none"}}>
            <div style={{fontSize:"16px",fontWeight:800,color:r.c,minWidth:"36px"}}>{r.pct}</div>
            <div>
              <div style={{fontSize:"13px",fontWeight:600,color:C.txt}}>{r.dest}</div>
              <div style={{fontSize:"11px",color:C.sub}}>{r.why}</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ── WATCHLIST TAB ─────────────────────────────────────────
function WatchlistTab() {
  const [cache,setCache]=useState({});
  const [items,setItems]=useState([
    {id:1, ticker:"GOOGL",name:"Alphabet Inc",      sector:"Cloud/AI",            note:"Q1 beat Cloud +63%. Verify Shariah.",          action:"WATCH",priority:"High"},
    {id:2, ticker:"AVGO", name:"Broadcom Inc",       sector:"Semiconductors/AI",   note:"Meta+OpenAI deals. Buy $390-420.",             action:"ADD",  priority:"High"},
    {id:3, ticker:"MU",   name:"Micron Technology",  sector:"AI Memory",           note:"52wk high $759. Up 700% from lows.",           action:"ADD",  priority:"High"},
    {id:4, ticker:"AMD",  name:"Adv Micro Devices",  sector:"AI Chips",            note:"HLAL 1.76%. Q1 beat +112% YTD.",              action:"HOLD", priority:"High"},
    {id:5, ticker:"JNJ",  name:"Johnson & Johnson",  sector:"Healthcare",          note:"HLAL 1.71%. Shariah compliant per Zoya.",      action:"WATCH",priority:"Medium"},
    {id:6, ticker:"INTC", name:"Intel Corp",         sector:"Semiconductors",      note:"HLAL 1.28%. Apple/Google fab deal. Wait $100-110.",action:"WATCH",priority:"Medium"},
    {id:7, ticker:"CSCO", name:"Cisco Systems",      sector:"Networking/AI",       note:"HLAL 1.12%. AI networking pivot.",             action:"WATCH",priority:"Medium"},
    {id:8, ticker:"CVX",  name:"Chevron Corp",       sector:"Energy",              note:"HLAL 1.10%. UBS target $220. Dividend 3.6%.", action:"WATCH",priority:"Low"},
    {id:9, ticker:"PG",   name:"Procter & Gamble",   sector:"Consumer Staples",    note:"HLAL 1.08%. UBS $172 target. Dividend 2.9%.", action:"WATCH",priority:"Low"},
    {id:10,ticker:"LRCX", name:"Lam Research Corp",  sector:"Semiconductor Equip", note:"HLAL 0.99%. Record Q3 revenue.",              action:"WATCH",priority:"Medium"},
  ]);
  const [researching,setResearching]=useState({});
  const aborts=useRef({});
  const [showForm,setShowForm]=useState(false);
  const [form,setForm]=useState({ticker:"",name:"",sector:"",note:"",action:"WATCH",priority:"Medium"});
  const [editId,setEditId]=useState(null);

  const getD=t=>WATCH_DATA[t]||cache[t]||null;

  const research=async(ticker)=>{
    if(researching[ticker]===true) return;
    const ctrl=new AbortController();
    aborts.current[ticker]=ctrl;
    const tid=setTimeout(()=>ctrl.abort(),30000);
    setResearching(r=>({...r,[ticker]:true}));
    try{
      const res=await fetch("https://api.anthropic.com/v1/messages",{
        method:"POST",signal:ctrl.signal,
        headers:{"Content-Type":"application/json"},
        body:JSON.stringify({
          model:"claude-sonnet-4-20250514",max_tokens:800,
          tools:[{type:"web_search_20250305",name:"web_search"}],
          system:"Research the stock and return ONLY valid JSON with keys: price, target, upside, consensus, buyRange, shariah, note. No markdown, no extra text.",
          messages:[{role:"user",content:"Research "+ticker+" stock current price and analyst data today. Return only JSON with keys: price (string like '$123.45'), target, upside, consensus, buyRange, shariah (Shariah OK or Verify Shariah), note."}]
        })
      });
      clearTimeout(tid);
      const data=await res.json();
      const tb=data.content?.find(b=>b.type==="text");
      if(tb?.text){
        let raw=tb.text.replace(/```json|```/g,"").trim();
        const match=raw.match(/\{[\s\S]*\}/);
        if(match){
          const parsed=JSON.parse(match[0]);
          setCache(c=>({...c,[ticker]:parsed}));
          setResearching(r=>({...r,[ticker]:"done"}));
        }
      }
    }catch(e){
      clearTimeout(tid);
      setResearching(r=>({...r,[ticker]:e.name==="AbortError"?"timeout":"error"}));
    }
  };

  const save=()=>{
    if(!form.ticker.trim()) return;
    if(editId!==null){
      setItems(items.map(i=>i.id===editId?{...form,ticker:form.ticker.toUpperCase(),id:editId}:i));
      setEditId(null);
    }else{
      setItems([...items,{...form,ticker:form.ticker.toUpperCase(),id:Date.now()}]);
    }
    setForm({ticker:"",name:"",sector:"",note:"",action:"WATCH",priority:"Medium"});
    setShowForm(false);
  };
  const remove=id=>setItems(items.filter(i=>i.id!==id));
  const startEdit=item=>{
    setForm({ticker:item.ticker,name:item.name,sector:item.sector,note:item.note,action:item.action,priority:item.priority});
    setEditId(item.id);setShowForm(true);
  };

  return(
    <div>
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:"16px"}}>
        <div>
          <div style={{fontSize:"16px",fontWeight:700,color:C.txt}}>Watchlist</div>
          <div style={{fontSize:"12px",color:C.sub}}>Tracking - not yet invested</div>
        </div>
        <button onClick={()=>{setShowForm(!showForm);setEditId(null);setForm({ticker:"",name:"",sector:"",note:"",action:"WATCH",priority:"Medium"});}}
          style={{background:`linear-gradient(135deg,${C.blue2},${C.blue})`,border:"none",borderRadius:"12px",padding:"10px 18px",color:"#fff",fontWeight:700,fontSize:"13px",cursor:"pointer"}}>
          + Add
        </button>
      </div>
      {showForm&&(
        <div style={{background:C.surface,border:`1px solid ${C.blue}`,borderRadius:"16px",padding:"18px",marginBottom:"16px"}}>
          <div style={{fontSize:"14px",fontWeight:700,color:C.blue,marginBottom:"14px"}}>{editId!==null?"Edit Ticker":"Add Ticker"}</div>
          <div style={{display:"flex",flexDirection:"column",gap:"10px",marginBottom:"14px"}}>
            {[{l:"Ticker",k:"ticker",ph:"AAPL"},{l:"Company",k:"name",ph:"Apple Inc"},{l:"Sector",k:"sector",ph:"Technology"},{l:"Notes",k:"note",ph:"Why watching..."}].map(f=>(
              <div key={f.k}>
                <div style={{fontSize:"11px",color:C.sub,marginBottom:"4px",fontWeight:600}}>{f.l}</div>
                <input value={form[f.k]} onChange={e=>setForm({...form,[f.k]:f.k==="ticker"?e.target.value.toUpperCase():e.target.value})}
                  placeholder={f.ph} style={{width:"100%",background:C.surface2,border:`1px solid ${C.border2}`,borderRadius:"10px",padding:"10px 12px",color:C.txt,fontSize:"13px",boxSizing:"border-box"}}/>
              </div>
            ))}
            <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:"10px"}}>
              {[{l:"Intent",k:"action",opts:["ADD","HOLD","WATCH","REDUCE"]},{l:"Priority",k:"priority",opts:["High","Medium","Low"]}].map(f=>(
                <div key={f.k}>
                  <div style={{fontSize:"11px",color:C.sub,marginBottom:"4px",fontWeight:600}}>{f.l}</div>
                  <select value={form[f.k]} onChange={e=>setForm({...form,[f.k]:e.target.value})}
                    style={{width:"100%",background:C.surface2,border:`1px solid ${C.border2}`,borderRadius:"10px",padding:"10px 12px",color:C.txt,fontSize:"13px",boxSizing:"border-box"}}>
                    {f.opts.map(o=><option key={o} value={o}>{o}</option>)}
                  </select>
                </div>
              ))}
            </div>
          </div>
          <div style={{display:"flex",gap:"8px"}}>
            <button onClick={save} style={{flex:1,background:C.blue2,border:"none",borderRadius:"10px",padding:"12px",color:"#fff",fontWeight:700,fontSize:"13px",cursor:"pointer"}}>{editId!==null?"Save":"Add to Watchlist"}</button>
            <button onClick={()=>{setShowForm(false);setEditId(null);}} style={{background:C.surface2,border:`1px solid ${C.border2}`,borderRadius:"10px",padding:"12px 16px",color:C.sub,fontSize:"13px",cursor:"pointer"}}>Cancel</button>
          </div>
        </div>
      )}
      <div style={{display:"flex",flexDirection:"column",gap:"10px"}}>
        {items.map(item=>{
          const d=getD(item.ticker);
          const ac=AC[item.action];
          const st=researching[item.ticker];
          return(
            <div key={item.id} style={{background:C.surface,border:`1px solid ${C.border}`,borderRadius:"16px",padding:"16px"}}>
              <div style={{display:"flex",alignItems:"flex-start",gap:"12px"}}>
                <div style={{background:ac+"22",border:`1.5px solid ${ac}66`,borderRadius:"10px",padding:"8px 12px",textAlign:"center",flexShrink:0}}>
                  <div style={{fontSize:"14px",fontWeight:800,color:ac}}>{item.ticker}</div>
                  <div style={{fontSize:"9px",color:C.muted}}>{item.action}</div>
                </div>
                <div style={{flex:1,minWidth:0}}>
                  <div style={{fontSize:"14px",fontWeight:600,color:C.txt}}>{item.name}</div>
                  <div style={{fontSize:"11px",color:C.sub}}>{item.sector}</div>
                  {item.note&&<div style={{fontSize:"11px",color:C.sub,marginTop:"4px",fontStyle:"italic"}}>{item.note}</div>}
                </div>
                {d&&<div style={{textAlign:"right",flexShrink:0}}>
                  <div style={{fontSize:"16px",fontWeight:700,color:C.txt}}>{d.price}</div>
                  <div style={{fontSize:"12px",color:C.add,fontWeight:600}}>{d.upside}</div>
                </div>}
              </div>
              {d&&(
                <div style={{marginTop:"12px",paddingTop:"12px",borderTop:`1px solid ${C.border}`}}>
                  <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:"8px",marginBottom:"10px"}}>
                    {[{l:"Target",v:d.target},{l:"Buy Range",v:d.buyRange},{l:"Consensus",v:(d.consensus||"").split(" ").slice(0,2).join(" ")}].map(m=>(
                      <div key={m.l} style={{background:C.surface2,border:`1px solid ${C.border2}`,borderRadius:"8px",padding:"8px",textAlign:"center"}}>
                        <div style={{fontSize:"9px",color:C.sub,marginBottom:"2px",fontWeight:600}}>{m.l}</div>
                        <div style={{fontSize:"11px",fontWeight:700,color:C.txt}}>{m.v}</div>
                      </div>
                    ))}
                  </div>
                  <div style={{fontSize:"12px",color:C.sub,lineHeight:1.6,marginBottom:"6px"}}>{d.note}</div>
                  <div style={{fontSize:"11px",color:d.shariah?.startsWith("Shariah OK")?C.add:C.hold,fontWeight:600}}>{d.shariah}</div>
                </div>
              )}
              <div style={{display:"flex",gap:"8px",marginTop:"12px"}}>
                {!d&&(
                  st===true
                  ?<div style={{flex:1,background:C.surface2,border:`1px solid ${C.blue}`,borderRadius:"8px",padding:"8px",textAlign:"center",color:C.blue,fontSize:"12px"}}>Researching...</div>
                  :st==="timeout"
                  ?<button onClick={()=>research(item.ticker)} style={{flex:1,background:C.hold+"22",border:`1px solid ${C.hold}`,borderRadius:"8px",padding:"8px",color:C.hold,fontSize:"12px",cursor:"pointer"}}>Timed out - Retry</button>
                  :st==="error"
                  ?<button onClick={()=>research(item.ticker)} style={{flex:1,background:C.reduce+"22",border:`1px solid ${C.reduce}`,borderRadius:"8px",padding:"8px",color:C.reduce,fontSize:"12px",cursor:"pointer"}}>Error - Retry</button>
                  :<button onClick={()=>research(item.ticker)} style={{flex:1,background:`linear-gradient(135deg,${C.blue2},${C.blue})`,border:"none",borderRadius:"8px",padding:"8px",color:"#fff",fontSize:"12px",fontWeight:700,cursor:"pointer"}}>Research with AI</button>
                )}
                <button onClick={()=>startEdit(item)} style={{background:C.surface2,border:`1px solid ${C.border2}`,borderRadius:"8px",padding:"8px 12px",color:C.sub,fontSize:"12px",cursor:"pointer"}}>Edit</button>
                <button onClick={()=>remove(item.id)} style={{background:C.reduce+"18",border:`1px solid ${C.reduce}55`,borderRadius:"8px",padding:"8px 12px",color:C.reduce,fontSize:"12px",cursor:"pointer"}}>Remove</button>
              </div>
            </div>
          );
        })}
      </div>
      {items.length===0&&(
        <div style={{background:C.surface,border:`1px dashed ${C.border2}`,borderRadius:"16px",padding:"40px",textAlign:"center",color:C.sub,fontSize:"13px"}}>
          Watchlist is empty. Add tickers you are tracking.
        </div>
      )}
    </div>
  );
}

// ── MAIN APP ──────────────────────────────────────────────
const TABS=[{id:0,icon:"📊",label:"Portfolio"},{id:1,icon:"💡",label:"Insights"},{id:2,icon:"👁",label:"Watchlist"}];

export default function App() {
  const [tab,setTab]=useState(0);
  const [holdings,setHoldings]=useState(baseHoldings);
  const [priceStatus,setPriceStatus]=useState("idle");
  const [lastUpdated,setLastUpdated]=useState("");

  const loadPrices = async () => {
    setPriceStatus("loading");
    try {
      const tickers = baseHoldings.map(h=>h.ticker);
      const prices = await fetchLivePrices(tickers);
      if (!prices) throw new Error("No data returned");

      setHoldings(baseHoldings.map(h => {
        const live = prices[h.ticker];
        if (!live || live.price===undefined || live.price===null) return h;
        const chgPct = live.changePercent ?? live.change ?? h.chg;
        const numChg = typeof chgPct === "number" ? parseFloat(chgPct.toFixed(2)) : h.chg;
        return {
          ...h,
          price: typeof live.price === "number" ? live.price : h.price,
          chg: numChg,
          pos: typeof numChg === "number" ? numChg >= 0 : h.pos,
        };
      }));

      const now = new Date();
      setLastUpdated(now.toLocaleTimeString("en-AE",{hour:"2-digit",minute:"2-digit",timeZone:"Asia/Dubai"}));
      setPriceStatus("done");
    } catch(e) {
      console.error("Price fetch error:", e);
      setPriceStatus("error");
    }
  };

  useEffect(() => { loadPrices(); }, []);

  return(
    <div style={{fontFamily:"Inter,system-ui,sans-serif",background:C.bg,color:C.txt,minHeight:"100vh",maxWidth:"480px",margin:"0 auto",display:"flex",flexDirection:"column"}}>
      <div style={{background:C.surface,padding:"18px 18px 0",position:"sticky",top:0,zIndex:100,borderBottom:`1px solid ${C.border}`}}>
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:"14px"}}>
          <div>
            <div style={{fontSize:"18px",fontWeight:800,color:C.txt}}>My Portfolio</div>
            <div style={{fontSize:"11px",color:C.sub}}>Shariah-Compliant | Conservative</div>
          </div>
          <div style={{background:`linear-gradient(135deg,${C.blue2},${C.blue})`,borderRadius:"10px",padding:"6px 12px",fontSize:"11px",fontWeight:700,color:"#fff"}}>Conservative</div>
        </div>
        <div style={{display:"flex",gap:"8px",overflowX:"auto",paddingBottom:"12px"}}>
          <div style={{fontSize:"11px",color:C.sub,flexShrink:0,alignSelf:"center",fontWeight:600}}>Earnings:</div>
          {EARNINGS.map(e=>(
            <div key={e.t} style={{flexShrink:0,background:e.hot?C.hold+"22":C.surface2,border:`1px solid ${e.hot?C.hold:C.border2}`,borderRadius:"20px",padding:"5px 12px",display:"flex",gap:"6px",alignItems:"center"}}>
              <span style={{fontSize:"12px",fontWeight:700,color:e.hot?C.hold:C.sub}}>{e.t}</span>
              <span style={{fontSize:"11px",color:C.muted}}>{e.d}</span>
            </div>
          ))}
        </div>
        <div style={{display:"flex",gap:"2px"}}>
          {TABS.map(t=>(
            <button key={t.id} onClick={()=>setTab(t.id)}
              style={{flex:1,padding:"8px",background:"transparent",color:tab===t.id?C.blue:C.sub,border:"none",borderBottom:`2px solid ${tab===t.id?C.blue:"transparent"}`,cursor:"pointer",fontSize:"11px",fontWeight:tab===t.id?700:500,display:"flex",flexDirection:"column",alignItems:"center",gap:"2px"}}>
              <span style={{fontSize:"18px",opacity:tab===t.id?1:0.45}}>{t.icon}</span>
              <span>{t.label}</span>
            </button>
          ))}
        </div>
      </div>
      <div style={{flex:1,overflowY:"auto",padding:"16px 18px 32px"}}>
        {tab===0&&<PortfolioTab holdings={holdings} priceStatus={priceStatus} lastUpdated={lastUpdated} onRefresh={loadPrices}/>}
        {tab===1&&<InsightsTab holdings={holdings}/>}
        {tab===2&&<WatchlistTab/>}
      </div>
    </div>
  );
}
