# Build a fresh complete repo including: Firestore wiring, Whop webhook + claims, secure rules, onboarding, scenario compare, NRR chart, PDF export, and CSV import function.
import os, json, zipfile, shutil, textwrap

root = "/mnt/data/audio-jones-saas-simulator-full"
if os.path.exists(root):
    shutil.rmtree(root)
os.makedirs(root, exist_ok=True)

def write(path, content=""):
    full = os.path.join(root, path)
    os.makedirs(os.path.dirname(full), exist_ok=True)
    with open(full, "w", encoding="utf-8") as f:
        f.write(content.strip() + "\n")

# package.json
write("package.json", json.dumps({
  "name": "audio-jones-saas-simulator",
  "private": True,
  "version": "1.0.0",
  "scripts": { "dev":"next dev", "build":"next build", "start":"next start" },
  "dependencies": {
    "firebase": "^10.13.0",
    "firebase-admin": "^12.5.0",
    "jose": "^5.9.2",
    "next": "14.2.4",
    "puppeteer": "^23.4.1",
    "react": "18.3.1",
    "react-dom": "18.3.1",
    "recharts": "^2.10.3",
    "csvtojson": "^2.0.10"
  },
  "devDependencies": {
    "typescript": "^5.5.4",
    "@types/node": "^20.11.30",
    "@types/react": "^18.2.66",
    "@types/react-dom": "^18.2.22",
    "tailwindcss": "^3.4.10",
    "postcss": "^8.4.39",
    "autoprefixer": "^10.4.19"
  }
}, indent=2))

# basic configs
write("tsconfig.json", json.dumps({"compilerOptions":{"target":"ES2020","module":"esnext","moduleResolution":"bundler","jsx":"preserve","strict":True,"baseUrl":".","paths":{"@/*":["./*"]}},"include":["**/*.ts","**/*.tsx"]}, indent=2))
write("postcss.config.js", "module.exports={plugins:{tailwindcss:{},autoprefixer:{}}}")
write("tailwind.config.ts", "export default {content:[\"./app/**/*.{ts,tsx}\",\"./components/**/*.{ts,tsx}\"],theme:{extend:{}},plugins:[]}")
write("styles/globals.css", "@tailwind base;@tailwind components;@tailwind utilities;")

# env
write(".env.example", textwrap.dedent("""
NEXT_PUBLIC_FIREBASE_API_KEY=
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=
NEXT_PUBLIC_FIREBASE_PROJECT_ID=
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=
NEXT_PUBLIC_FIREBASE_APP_ID=
WHOP_WEBHOOK_SECRET=
WHOP_JWT_PUBLIC_KEY=-----BEGIN PUBLIC KEY-----...-----END PUBLIC KEY-----
NEXT_PUBLIC_APP_URL=http://localhost:3000
SENTRY_DSN=
FIREBASE_SERVICE_ACCOUNT={"project_id":"...","client_email":"...","private_key":"-----BEGIN PRIVATE KEY-----\\n...\\n-----END PRIVATE KEY-----\\n"}
"""))

# app shell
write("app/layout.tsx", 'import "./../styles/globals.css";export default function Root({children}:{children:React.ReactNode}){return <html lang="en"><body className="min-h-screen">{children}</body></html>}')
write("app/page.tsx", 'export default function Page(){return <main className="p-8"><h1 className="text-2xl font-bold">Audio Jones — SaaS Profitability Simulator</h1><p className="text-neutral-600 mt-2">If content is king, context is god.</p><a className="underline mt-4 inline-block" href="/onboarding">Create your first model</a></main>}' )

# onboarding
write("components/AssumptionForm.tsx", textwrap.dedent("""
  "use client";
  import { useState } from "react";
  const Field = ({label, value, step=1, min=0, max=999999, onChange}:{label:string;value:number;step?:number;min?:number;max?:number;onChange:(n:number)=>void}) => (
    <label className="flex flex-col gap-1">
      <span className="text-sm text-neutral-600">{label}</span>
      <input className="rounded border px-3 py-2" type="number" step={step} min={min} max={max}
        value={value} onChange={e=>onChange(Number(e.currentTarget.value))} />
    </label>
  );
  export default function AssumptionForm({wid="demo", pid="demo", plan="pro"}:{wid?:string;pid?:string;plan?:"starter"|"pro"|"studio"}){
    const [state,setState]=useState({ arpa:20, newCustomersPerMonth:50, grossMarginPct:0.85, churnMonthlyPct:0.04, cac:120, expansionRatePct:0.01 });
    const [saving,setSaving]=useState(false);
    const submit = async ()=>{
      setSaving(true);
      const res = await fetch("/api/assumptions",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({wid,pid,plan,payload:state})});
      setSaving(false);
      if (res.ok) window.location.href = `/dashboard/${wid}/${pid}`;
      else alert("Failed: "+(await res.text()));
    };
    return (
      <div className="grid gap-4 md:grid-cols-2">
        <Field label="ARPA ($)" value={state.arpa} onChange={v=>setState({...state, arpa:v})} />
        <Field label="New Customers / mo" value={state.newCustomersPerMonth} onChange={v=>setState({...state, newCustomersPerMonth:v})} />
        <Field label="Gross Margin %" step={0.01} max={0.99} value={state.grossMarginPct} onChange={v=>setState({...state, grossMarginPct:v})} />
        <Field label="Monthly churn %" step={0.001} max={0.5} value={state.churnMonthlyPct} onChange={v=>setState({...state, churnMonthlyPct:v})} />
        <Field label="CAC ($)" value={state.cac} onChange={v=>setState({...state, cac:v})} />
        <Field label="Expansion Rate %" step={0.001} max={0.5} value={state.expansionRatePct} onChange={v=>setState({...state, expansionRatePct:v})} />
        <button onClick={submit} disabled={saving} className="mt-2 rounded-xl border px-4 py-2">{saving? "Saving…" : "Save & View Dashboard"}</button>
      </div>
    );
  }
"""))
write("app/onboarding/page.tsx", textwrap.dedent("""
  import AssumptionForm from "@/components/AssumptionForm";
  export default function Onboarding(){
    return (
      <main className="mx-auto max-w-3xl p-8">
        <h1 className="text-2xl font-semibold">Create your first model</h1>
        <p className="text-neutral-600 mt-2">If content is king, context is god. Enter a few inputs—get decision-grade context.</p>
        <div className="mt-6">
          <AssumptionForm wid="demo" pid="demo" plan="pro" />
        </div>
      </main>
    );
  }
"""))

# charts + dashboard
write("components/NRRChart.tsx", textwrap.dedent("""
  "use client";
  import { LineChart, Line, XAxis, YAxis, Tooltip, CartesianGrid, ResponsiveContainer } from "recharts";
  export default function NRRChart({series}:{series:{month:number; nrr:number}[]}){
    return (
      <div className="w-full h-72">
        <ResponsiveContainer>
          <LineChart data={series}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="month" />
            <YAxis tickFormatter={(v)=> (v*100).toFixed(0) + '%'} />
            <Tooltip formatter={(v)=> [(Number(v)*100).toFixed(1)+'%','NRR']} />
            <Line type="monotone" dataKey="nrr" dot={false} />
          </LineChart>
        </ResponsiveContainer>
      </div>
    );
  }
"""))
write("components/ScenarioCompare.tsx", textwrap.dedent("""
  "use client";
  import { AreaChart, Area, XAxis, YAxis, Tooltip, CartesianGrid, ResponsiveContainer, Legend } from "recharts";
  export default function ScenarioCompare({base, cons, aggr}:{base:number[];cons:number[];aggr:number[]}){
    const data = base.map((v,i)=>({month:i+1, Base:v, Conservative:cons[i]||0, Aggressive:aggr[i]||0}));
    return (
      <div className="w-full h-80">
        <ResponsiveContainer>
          <AreaChart data={data}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="month" /><YAxis />
            <Tooltip /><Legend />
            <Area type="monotone" dataKey="Base" stackId="1" />
            <Area type="monotone" dataKey="Conservative" stackId="1" />
            <Area type="monotone" dataKey="Aggressive" stackId="1" />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    );
  }
"""))
write("app/dashboard/[workspaceId]/[projectId]/page.tsx", textwrap.dedent("""
  "use client";
  import { useEffect, useMemo, useState } from "react";
  import NRRChart from "@/components/NRRChart";
  import ScenarioCompare from "@/components/ScenarioCompare";

  export default function Page({ params }: { params:{workspaceId:string;projectId:string} }){
    const [data,setData]=useState<any>(null);
    useEffect(()=>{ fetch("/api/compute",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({wid:params.workspaceId,pid:params.projectId,netBurn:10000})}).then(r=>r.json()).then(setData); },[params]);

    const nrrSeries = useMemo(()=>{
      if (!data?.mrr) return [];
      return data.churnMrr.map((c:number, i:number)=>{
        const start = (i===0? data.mrr[0] : data.mrr[i-1]) * 12;
        const expansion = (data.expansionMrr[i]||0) * 12;
        const churn = (data.churnMrr[i]||0) * 12;
        const nrr = start ? (start + expansion - churn)/start : 1;
        return { month: i+1, nrr };
      });
    },[data]);

    const cons = useMemo(()=> data?.mrr?.map((v:number)=> Math.round(v*0.9)) || [], [data]);
    const aggr = useMemo(()=> data?.mrr?.map((v:number)=> Math.round(v*1.15)) || [], [data]);

    return (
      <main className="p-8 max-w-6xl mx-auto">
        <div className="flex items-center justify-between">
          <h1 className="text-xl font-semibold">Dashboard</h1>
          <a className="underline" href="/onboarding">Edit assumptions</a>
        </div>

        {!data ? <p className="mt-6">Computing…</p> : (
          <>
            <section className="mt-6">
              <h2 className="text-lg font-medium">Scenario compare (MRR)</h2>
              <ScenarioCompare base={data.mrr} cons={cons} aggr={aggr} />
            </section>
            <section className="mt-8">
              <h2 className="text-lg font-medium">NRR over time</h2>
              <NRRChart series={nrrSeries} />
            </section>
            <section className="mt-8">
              <h2 className="text-lg font-medium">KPIs</h2>
              <pre className="bg-neutral-100 p-4 rounded mt-2">{JSON.stringify(data.KPIs,null,2)}</pre>
            </section>
          </>
        )}
      </main>
    );
  }
"""))

# lib
write("lib/firebase.ts", textwrap.dedent("""
  import { initializeApp, getApps } from "firebase/app";
  import { getAuth } from "firebase/auth";
  import { getFirestore } from "firebase/firestore";
  import { getStorage } from "firebase/storage";
  const config = {
    apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY!,
    authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN!,
    projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID!,
    storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET!,
    appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID!,
  };
  export const app = getApps().length ? getApps()[0] : initializeApp(config);
  export const auth = getAuth(app);
  export const db = getFirestore(app);
  export const storage = getStorage(app);
"""))
write("lib/formulas.ts", textwrap.dedent("""
  export const arr = (mrr: number) => mrr * 12;
  export const ltv = (arpa: number, gmPct: number, churnMonthlyPct: number) => (arpa * gmPct) / Math.max(churnMonthlyPct, 0.0001);
  export const ltvToCac = (ltvVal: number, cac: number) => ltvVal / Math.max(cac, 0.01);
  export const paybackMonths = (cac: number, arpa: number, gmPct: number) => cac / Math.max(arpa * gmPct, 0.01);
  export const nrr = (startARR: number, expansion: number, churn: number) => (startARR + expansion - churn) / Math.max(startARR, 0.01);
  export const burnMultiple = (netBurn: number, netNewARR: number) => netBurn / Math.max(netNewARR, 0.01);
"""))
write("lib/plan.ts", 'export const PLAN_LIMITS={starter:{projects:1},pro:{projects:5},studio:{projects:10}} as const;export type PlanKey=keyof typeof PLAN_LIMITS;')
write("lib/admin.ts", textwrap.dedent("""
  import * as admin from "firebase-admin";
  let app: admin.app.App | null = null;
  export function initAdmin(){
    if (!admin.apps.length){
      if (process.env.FIREBASE_SERVICE_ACCOUNT){
        const key = JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT as string);
        app = admin.initializeApp({ credential: admin.credential.cert(key), storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET });
      } else { app = admin.initializeApp(); }
    }
    return { admin, app: admin.app() };
  }
"""))

# api routes
write("app/api/assumptions/route.ts", textwrap.dedent("""
  import { NextRequest, NextResponse } from "next/server";
  import { initAdmin } from "@/lib/admin";
  import { PLAN_LIMITS } from "@/lib/plan";

  export async function POST(req: NextRequest){
    const { wid, pid, payload, plan="starter" } = await req.json();
    const { admin } = initAdmin();
    const db = admin.firestore();
    const wsRef = db.collection("workspaces").doc(wid);
    const projRef = wsRef.collection("projects").doc(pid);
    const limits = PLAN_LIMITS[plan as keyof typeof PLAN_LIMITS] || PLAN_LIMITS.starter;
    const projs = await wsRef.collection("projects").get();
    if (projs.size >= limits.projects) return NextResponse.json({error:"project_limit_exceeded"}, {status:403});
    await wsRef.set({ name: "Default", plan, updatedAt: admin.firestore.FieldValue.serverTimestamp() }, { merge: true });
    await projRef.set({ name: "Project", currency: "USD", updatedAt: admin.firestore.FieldValue.serverTimestamp() }, { merge: true });
    const c = payload?.churnMonthlyPct, gm = payload?.grossMarginPct;
    if (typeof c!=="number" || c<0.005 || c>0.15) return NextResponse.json({error:"churn_out_of_range"}, {status:422});
    if (typeof gm!=="number" || gm<0.5 || gm>0.99) return NextResponse.json({error:"gm_out_of_range"}, {status:422});
    const asRef = projRef.collection("assumptions").doc();
    await asRef.set({ ...payload, version: asRef.id, source: payload?.source||"manual", createdAt: admin.firestore.FieldValue.serverTimestamp() });
    return NextResponse.json({ id: asRef.id });
  }
"""))
write("app/api/scenarios/route.ts", textwrap.dedent("""
  import { NextRequest, NextResponse } from "next/server";
  import { initAdmin } from "@/lib/admin";
  export async function POST(req: NextRequest){
    const { wid, pid, label="Base", diff={} } = await req.json();
    const { admin } = initAdmin();
    const db = admin.firestore();
    const ref = db.collection("workspaces").doc(wid).collection("projects").doc(pid).collection("scenarios").doc();
    await ref.set({ label, diff, createdAt: admin.firestore.FieldValue.serverTimestamp() });
    return NextResponse.json({ id: ref.id });
  }
"""))
write("app/api/compute/route.ts", textwrap.dedent("""
  import { NextRequest, NextResponse } from "next/server";
  import { initAdmin } from "@/lib/admin";
  import { arr, ltv, ltvToCac, paybackMonths, nrr, burnMultiple as bm } from "@/lib/formulas";

  export async function POST(req: NextRequest){
    const { wid, pid, netBurn=0 } = await req.json();
    const { admin } = initAdmin();
    const db = admin.firestore();
    const asSnap = await db.collection("workspaces").doc(wid).collection("projects").doc(pid)
      .collection("assumptions").orderBy("createdAt","desc").limit(1).get();
    if (asSnap.empty) return NextResponse.json({error:"no_assumptions"},{status:404});
    const a:any = asSnap.docs[0].data();

    const horizon=12;
    let customers=Array(horizon).fill(0), mrr=Array(horizon).fill(0), newMrr=Array(horizon).fill(0), churnMrr=Array(horizon).fill(0), expansionMrr=Array(horizon).fill(0);
    let currentCustomers = Math.max(Math.round((a.newCustomersPerMonth)/(a.churnMonthlyPct || 0.01)),0);
    for(let t=0;t<horizon;t++){
      const acquired=a.newCustomersPerMonth; const churned=Math.round(currentCustomers*a.churnMonthlyPct);
      currentCustomers=currentCustomers+acquired-churned;
      customers[t]=currentCustomers; newMrr[t]=acquired*a.arpa; churnMrr[t]=churned*a.arpa; expansionMrr[t]=Math.round(currentCustomers*(a.expansionRatePct||0))*a.arpa;
      mrr[t]=Math.max(0,(customers[t]*a.arpa)+expansionMrr[t]-churnMrr[t]);
    }
    const lastARR=arr(mrr[horizon-1]);
    const ltvVal=ltv(a.arpa,a.grossMarginPct,a.churnMonthlyPct);
    const ltvCac=ltvToCac(ltvVal,a.cac);
    const payback=paybackMonths(a.cac,a.arpa,a.grossMarginPct);
    const nrrVal=nrr(arr(mrr[0]),expansionMrr[0]*12,churnMrr[0]*12);
    const burnMultiple=netBurn?bm(netBurn,Math.max(lastARR-arr(mrr[0]),0.01)):null;

    const docRef = await db.collection("workspaces").doc(wid).collection("projects").doc(pid).collection("forecasts").add({
      timeHorizonMonths:horizon, customers,mrr,newMrr,churnMrr,expansionMrr,
      KPIs:{ARR:lastARR,LTV:ltvVal,LTV_CAC:ltvCac,PaybackMonths:payback,NRR:nrrVal,BurnMultiple:burnMultiple},
      createdAt: admin.firestore.FieldValue.serverTimestamp(), assumptionsVersion: a.version || null
    });
    return NextResponse.json({ id: docRef.id, customers,mrr,newMrr,churnMrr,expansionMrr, KPIs:{ARR:lastARR,LTV:ltvVal,LTV_CAC:ltvCac,PaybackMonths:payback,NRR:nrrVal,BurnMultiple:burnMultiple} });
  }
"""))
write("app/api/export/pdf/route.ts", textwrap.dedent("""
  import { NextRequest, NextResponse } from "next/server";
  import { initAdmin } from "@/lib/admin";
  import puppeteer from "puppeteer";
  export async function POST(req: NextRequest){
    const { html, bucketPath = "reports/report.pdf" } = await req.json();
    const { admin } = initAdmin();
    const storage = admin.storage().bucket();
    const browser = await puppeteer.launch({ args: ["--no-sandbox"] });
    const page = await browser.newPage();
    await page.setContent(html || "<h1>Report</h1>", { waitUntil: "networkidle0" });
    const pdf = await page.pdf({ format: "A4", printBackground: true });
    await browser.close();
    const file = storage.file(bucketPath);
    await file.save(pdf, { contentType: "application/pdf", resumable: false });
    const [url] = await file.getSignedUrl({ action: "read", expires: Date.now()+1000*60*10 });
    return NextResponse.json({ url });
  }
"""))
write("app/api/whop/webhook/route.ts", textwrap.dedent("""
  import { NextRequest, NextResponse } from "next/server";
  import { initAdmin } from "@/lib/admin";
  import crypto from "crypto";

  function verifyWhop(raw: string, signature: string){
    const secret = process.env.WHOP_WEBHOOK_SECRET || "";
    const digest = "sha256=" + crypto.createHmac("sha256", secret).update(raw).digest("hex");
    try { return crypto.timingSafeEqual(Buffer.from(signature || ""), Buffer.from(digest)); } catch { return false; }
  }

  export async function POST(req: NextRequest){
    const raw = await req.text();
    const sig = req.headers.get("x-whop-signature") || "";
    if (!verifyWhop(raw, sig)) return NextResponse.json({ ok:false, error:"bad_sig" }, { status: 401 });

    const { admin } = initAdmin();
    const body = JSON.parse(raw);
    const { userEmail, workspaceId, plan } = body;
    if (!userEmail || !workspaceId || !plan) return NextResponse.json({ ok:false, error:"missing_fields" }, { status:422 });

    const user = await admin.auth().getUserByEmail(userEmail).catch(()=>null);
    if (!user) return NextResponse.json({ ok:false, error:"user_not_found" }, { status:404 });

    const current = (user.customClaims || {}) as any;
    const wsIds = Array.from(new Set([...(current.wsIds||[]), workspaceId]));
    const roles = { ...(current.roles||{}), [workspaceId]: Array.from(new Set([...(current.roles?.[workspaceId]||[]), "owner"])) };

    await admin.auth().setCustomUserClaims(user.uid, { ...current, plan, wsIds, roles });
    await admin.firestore().collection("workspaces").doc(workspaceId).set({ plan, updatedAt: admin.firestore.FieldValue.serverTimestamp() }, { merge: true });
    return NextResponse.json({ ok: true });
  }
"""))

# functions
write("functions/src/index.ts", textwrap.dedent("""
  import * as functions from "firebase-functions";
  import * as admin from "firebase-admin";
  import csv from "csvtojson";
  admin.initializeApp();

  export const onCsvUpload = functions.storage.object().onFinalize(async (obj) => {
    if (!obj.name || !obj.name.endsWith(".csv")) return;
    const file = admin.storage().bucket(obj.bucket).file(obj.name);
    const contents = (await file.download())[0].toString("utf8");
    const rows = await csv().fromString(contents);
    const db = admin.firestore();
    const wid = "demo"; const pid = "demo";
    const wsRef = db.collection("workspaces").doc(wid);
    await wsRef.set({ name:"Imported Workspace", plan:"pro", createdAt: admin.firestore.FieldValue.serverTimestamp() }, { merge: true });
    const projRef = wsRef.collection("projects").doc(pid);
    await projRef.set({ name:"Imported Project", currency:"USD", createdAt: admin.firestore.FieldValue.serverTimestamp() }, { merge: true });
    for (const r of rows){
      const payload = {
        arpa: Number(r.arpa || 0), newCustomersPerMonth: Number(r.newCustomersPerMonth || 0),
        grossMarginPct: Number(r.grossMarginPct || 0.8), churnMonthlyPct: Number(r.churnMonthlyPct || 0.04),
        cac: Number(r.cac || 100), expansionRatePct: Number(r.expansionRatePct || 0.01), source: "csv"
      };
      await projRef.collection("assumptions").add({ ...payload, createdAt: admin.firestore.FieldValue.serverTimestamp(), version: Date.now().toString() });
    }
    return;
  });
"""))

# rules
write("firestore.rules", textwrap.dedent("""
  rules_version = '2';
  service cloud.firestore {
    match /databases/{database}/documents {

      function inWs(wid) {
        return request.auth != null && wid in request.auth.token.wsIds;
      }
      function hasRole(wid, role) {
        return inWs(wid) && role in request.auth.token.roles[wid];
      }

      match /workspaces/{wid} {
        allow read: if hasRole(wid, "owner") || hasRole(wid, "editor") || hasRole(wid, "viewer");
        allow write: if hasRole(wid, "owner") || hasRole(wid, "editor");

        match /projects/{pid} {
          allow read: if hasRole(wid, "owner") || hasRole(wid, "editor") || hasRole(wid, "viewer");
          allow write: if hasRole(wid, "owner") || hasRole(wid, "editor");

          match /assumptions/{ver} {
            allow read: if hasRole(wid, "owner") || hasRole(wid, "editor") || hasRole(wid, "viewer");
            allow write: if hasRole(wid, "owner") || hasRole(wid, "editor");
          }
          match /scenarios/{sid} {
            allow read: if hasRole(wid, "owner") || hasRole(wid, "editor") || hasRole(wid, "viewer");
            allow write: if hasRole(wid, "owner") || hasRole(wid, "editor");
          }
          match /forecasts/{fid} {
            allow read: if hasRole(wid, "owner") || hasRole(wid, "editor") || hasRole(wid, "viewer");
            allow write: if hasRole(wid, "owner") || hasRole(wid, "editor");
          }
          match /reports/{rid} {
            allow read: if hasRole(wid, "owner") || hasRole(wid, "editor") || hasRole(wid, "viewer");
            allow write: if hasRole(wid, "owner") || hasRole(wid, "editor");
          }
        }
      }
    }
  }
"""))

# readme
write("README.md", textwrap.dedent("""
  # Audio Jones — SaaS Profitability Simulator (Full Build)

  ## Quickstart
  1) `cp .env.example .env.local` and fill Firebase client + `FIREBASE_SERVICE_ACCOUNT`
  2) `npm i`
  3) `npm run dev`
  4) Visit `/onboarding` to create assumptions, then view `/dashboard/demo/demo`

  ## API
  - POST `/api/assumptions` { wid, pid, payload, plan } → creates versioned assumptions
  - POST `/api/compute` { wid, pid, netBurn } → computes KPIs, persists forecast
  - POST `/api/whop/webhook` { userEmail, workspaceId, plan } + `x-whop-signature` → sets Custom Claims and updates workspace plan
  - POST `/api/export/pdf` { html, bucketPath } → returns signed URL to PDF

  ## Functions
  - `onCsvUpload` parses any uploaded `.csv` and creates assumptions under `workspaces/demo/projects/demo`

  ## Security
  - Firestore rules use workspace-scoped roles: `wsIds` and `roles[wid]` must be set on the user.
"""))

# zip
zip_path = "/mnt/data/audio-jones-saas-simulator-full.zip"
with zipfile.ZipFile(zip_path, "w", zipfile.ZIP_DEFLATED) as z:
    for dirpath, _, filenames in os.walk(root):
        for fname in filenames:
            z.write(os.path.join(dirpath, fname), os.path.relpath(os.path.join(dirpath, fname), root))

zip_path
# Firebase Studio

This is a NextJS starter in Firebase Studio.

To get started, take a look at src/app/page.tsx.
