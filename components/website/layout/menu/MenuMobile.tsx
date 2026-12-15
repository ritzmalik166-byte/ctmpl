"use client";

// GENERATED from the Figma menu frame ("Mega Menu · Paper Art (Mobile 390)") by codegen.py: every layer at its Figma place and size,
// styled as drawn. Edit the generator (or the Figma frame) rather than this file.

import Link from "next/link";
import { MenuServiceGrid } from "./MenuServices";
import type { Ref } from "react";
import { LetterPad, PadField, PadSubmit } from "./MenuLetterPad";
import { MenuTab } from "./MenuTab";

export const MENU_MOBILE_SIZE = { width: 390, height: 3072 } as const;

export function MenuMobile({ onClose, onNavigate, closeRef, dateline }: { onClose: () => void; onNavigate: () => void; closeRef: Ref<HTMLButtonElement>; dateline: string }) {
  return (
    <div className="relative" style={{ width: 390, height: 3072 }}>
      <div data-menu="masthead" className="absolute" style={{ left: 0, top: 0, width: 390, height: 124, backgroundImage: "url(/images/website/menu/paper-55.webp)", backgroundSize: "cover", backgroundPosition: "center", backgroundBlendMode: "multiply", backgroundColor: "#fbf3e6", boxShadow: "0px 6px 14px 0px rgba(64,41,20,0.2)" }}>
        <Link href="/" onClick={onNavigate} aria-label="Creative Thinks Media: home" className="absolute" style={{ left: 16, top: 26, width: 100, height: 35, backgroundImage: "url(/images/website/menu/ctm-logo.webp)", backgroundSize: "contain", backgroundPosition: "center", backgroundRepeat: "no-repeat" }} />
        <div className="absolute" style={{ left: 16, top: 79, width: 358, height: 1.5, backgroundColor: "#2b2825" }} />
        <p className="absolute" style={{ left: 57, top: 90, width: 276, height: 11, fontFamily: "var(--font-typewriter)", fontWeight: 700, fontSize: 9.5, lineHeight: "10.67px", color: "#4a433d", whiteSpace: "pre", letterSpacing: 1.4 }}>{dateline}</p>
      </div>
      <div data-menu="masthead" className="absolute" style={{ left: 0, top: 123, width: 390, height: 12, overflow: "hidden", filter: "drop-shadow(0px 4px 3px rgba(64,41,20,0.18))" }}>
        <svg aria-hidden="true" className="absolute" viewBox="0 0 390 11.6" style={{ left: 0, top: 0, width: 390, height: 11.6, overflow: "visible" }}><path d="M0 0L390 0L390 4.8L390 8.8L375 5.7L367.9 5.1L354.3 4.8L345 10.2L335.7 8.6L321.2 11.6L310 5.7L299.5 7L287.7 5.3L273.5 4.1L259.7 3.4L250.6 7L239.2 8.4L226.6 9.6L216.9 10.5L210.5 3.6L200.5 10.8L193.6 10L181.2 10.7L171.5 9.9L157.6 8.4L144.9 5.7L130.1 9.9L115.9 8.8L105.2 9.7L96.4 4.8L85.4 5L75.6 7.6L60.7 6.7L53 9.1L39.8 11.4L33.4 9.5L25.6 6.2L11.4 6.1L4.7 7.1L0 6L0 0Z" fill="#fbf3e6" fillRule="nonzero" /></svg>
      </div>
      <button ref={closeRef} type="button" onClick={onClose} aria-label="Close menu" data-menu="masthead" className="absolute cursor-pointer transition-[translate,rotate] duration-300 hover:-translate-y-0.5 hover:-rotate-2" style={{ left: 284, top: 24, width: 90, height: 40, transformOrigin: "0 0", transform: "matrix(0.99756, 0.06976, -0.06976, 0.99756, 0, 0)", backgroundColor: "#e8c98e", borderRadius: 6, boxShadow: "0px 4px 8px 0px rgba(64,41,20,0.25)" }}>
        <div className="absolute" style={{ left: 9, top: 15, width: 10, height: 10, backgroundColor: "#fbf3e6", borderRadius: "50%", boxSizing: "border-box", border: "1.5px solid #b38f5c" }} />
        <p className="absolute" style={{ left: 26, top: 11, width: 39, height: 17, fontFamily: "var(--font-instrument)", fontWeight: 700, fontSize: 14, lineHeight: "17.08px", color: "#2b2825", whiteSpace: "pre" }}>Close</p>
        <div className="absolute" style={{ left: 68, top: 14, width: 12, height: 12, overflow: "hidden" }}>
          <svg aria-hidden="true" className="absolute" viewBox="0 0 8.57 8.57" style={{ left: 1.71, top: 1.71, width: 8.57, height: 8.57, overflow: "visible" }}><path d="M0 0L8.57143 8.57143ZM8.57143 0L0 8.57143Z" fill="#000000" fillRule="nonzero" /><path d="M0.72731 -0.72731C0.325628 -1.12899 -0.325628 -1.12899 -0.72731 -0.72731C-1.12899 -0.325628 -1.12899 0.325628 -0.72731 0.72731L0 0L0.72731 -0.72731ZM7.84412 9.29874C8.2458 9.70042 8.89706 9.70042 9.29874 9.29874C9.70042 8.89706 9.70042 8.2458 9.29874 7.84412L8.57143 8.57143L7.84412 9.29874ZM9.29874 0.72731C9.70042 0.325628 9.70042 -0.325628 9.29874 -0.72731C8.89706 -1.12899 8.2458 -1.12899 7.84412 -0.72731L8.57143 0L9.29874 0.72731ZM-0.72731 7.84412C-1.12899 8.2458 -1.12899 8.89706 -0.72731 9.29874C-0.325628 9.70042 0.325628 9.70042 0.72731 9.29874L0 8.57143L-0.72731 7.84412ZM0 0L-0.72731 0.72731L7.84412 9.29874L8.57143 8.57143L9.29874 7.84412L0.72731 -0.72731L0 0ZM8.57143 0L7.84412 -0.72731L-0.72731 7.84412L0 8.57143L0.72731 9.29874L9.29874 0.72731L8.57143 0Z" fill="#2b2825" /></svg>
        </div>
      </button>
      <div data-menu="part" className="absolute" style={{ left: 16, top: 156, width: 358, height: 600 }}>
        <div className="absolute" style={{ left: 8, top: 34, width: 350, height: 560, transformOrigin: "0 0", transform: "matrix(0.99985, 0.01745, -0.01745, 0.99985, 0, 0)", backgroundColor: "#d7b377", borderRadius: 8, boxShadow: "0px 6px 12px 0px rgba(64,41,20,0.22)" }} />
        <div className="absolute" style={{ left: 0, top: 30, width: 358, height: 560, backgroundImage: "url(/images/website/menu/kraft-35.webp)", backgroundSize: "cover", backgroundPosition: "center", backgroundBlendMode: "multiply", backgroundColor: "#e8c98e", borderRadius: 8, boxShadow: "0px 4px 10px 0px rgba(64,41,20,0.2)" }} />
        <div className="absolute" style={{ left: 0, top: 0, width: 196, height: 40, backgroundColor: "#e8c98e", borderRadius: "8px 14px 0px 0px" }}>
          <p className="absolute" style={{ left: 14, top: 13, width: 183, height: 14, fontFamily: "var(--font-typewriter)", fontWeight: 700, fontSize: 12.5, lineHeight: "14.04px", color: "#3d3026", whiteSpace: "pre", letterSpacing: 2.2 }}>INSIDE THIS EDITION</p>
        </div>
        <svg aria-hidden="true" className="absolute" viewBox="0 0 24 24" style={{ left: 318, top: 6, width: 24, height: 24, transformOrigin: "0 0", transform: "matrix(0.98481, 0.17365, -0.17365, 0.98481, 0, 0)", overflow: "visible" }}><defs><radialGradient id="mg2" gradientUnits="userSpaceOnUse" cx="30.22" cy="-3.11" r="37.78"><stop offset="0" stopColor="#e35f5f" /><stop offset="1" stopColor="#e7855e" /></radialGradient></defs><path d="M0 0L24 0L24 24L0 0Z" fill="url(#mg2)" fillRule="nonzero" /></svg>
        <div className="absolute" style={{ left: 214, top: 12, width: 100, height: 30, overflow: "hidden" }}>
          <svg aria-hidden="true" className="absolute" viewBox="0 0 94 20.14" style={{ left: 2, top: 5.86, width: 94, height: 20.14, overflow: "visible" }}><path d="M-0.0536876 19.4424C-0.439148 19.4721 -0.727589 19.8086 -0.697938 20.1941C-0.668287 20.5795 -0.331773 20.868 0.0536876 20.8383L0 20.1404L-0.0536876 19.4424ZM93.9682 0.839652C94.3544 0.857207 94.6817 0.55836 94.6993 0.17216C94.7168 -0.214041 94.418 -0.541349 94.0318 -0.558904L94 0.140374L93.9682 0.839652ZM1.54648 20.704C1.93105 20.6645 2.21074 20.3206 2.17119 19.9361C2.13163 19.5515 1.78781 19.2718 1.40324 19.3114L1.47486 20.0077L1.54648 20.704ZM5.27152 18.7876C4.89018 18.8512 4.63256 19.2118 4.6961 19.5932C4.75964 19.9745 5.12029 20.2321 5.50163 20.1686L5.38658 19.4781L5.27152 18.7876ZM8.43901 19.6161C8.81745 19.5371 9.06019 19.1663 8.98119 18.7878C8.90218 18.4094 8.53135 18.1666 8.15291 18.2456L8.29596 18.9309L8.43901 19.6161ZM11.9692 17.3544C11.5947 17.4506 11.3691 17.8321 11.4653 18.2065C11.5614 18.581 11.9429 18.8066 12.3174 18.7104L12.1433 18.0324L11.9692 17.3544ZM15.1917 17.9285C15.5634 17.822 15.7784 17.4344 15.6719 17.0628C15.5655 16.6911 15.1779 16.4761 14.8062 16.5826L14.999 17.2555L15.1917 17.9285ZM18.5654 15.4445C18.1969 15.5615 17.9931 15.955 18.1101 16.3235C18.2271 16.692 18.6207 16.8958 18.9891 16.7788L18.7773 16.1116L18.5654 15.4445ZM21.8159 15.8555C22.1825 15.7328 22.3801 15.3361 22.2574 14.9695C22.1346 14.6029 21.7379 14.4052 21.3714 14.528L21.5936 15.1917L21.8159 15.8555ZM25.0952 13.2499C24.7303 13.3776 24.5381 13.777 24.6659 14.1419C24.7937 14.5068 25.193 14.699 25.5579 14.5712L25.3266 13.9105L25.0952 13.2499ZM28.3532 13.5827C28.7173 13.4529 28.9073 13.0525 28.7776 12.6883C28.6478 12.3242 28.2474 12.1342 27.8832 12.2639L28.1182 12.9233L28.3532 13.5827ZM31.6027 10.9331C31.2387 11.0634 31.0493 11.4641 31.1796 11.8281C31.31 12.1921 31.7107 12.3815 32.0746 12.2511L31.8386 11.5921L31.6027 10.9331ZM34.863 11.2561C35.2273 11.1268 35.4178 10.7266 35.2885 10.3623C35.1592 9.99797 34.759 9.80747 34.3947 9.9368L34.6288 10.5965L34.863 11.2561ZM38.1231 8.62883C37.7577 8.75515 37.5639 9.15375 37.6902 9.51913C37.8166 9.88451 38.2151 10.0783 38.5805 9.95199L38.3518 9.29041L38.1231 8.62883ZM41.3774 8.99895C41.7439 8.87603 41.9414 8.47925 41.8185 8.11271C41.6956 7.74617 41.2988 7.54868 40.9323 7.67159L41.1549 8.33527L41.3774 8.99895ZM44.696 6.44148C44.3275 6.55852 44.1237 6.9521 44.2408 7.32055C44.3578 7.68901 44.7514 7.89282 45.1199 7.77578L44.9079 7.10863L44.696 6.44148ZM47.9387 6.90211C48.3088 6.79037 48.5183 6.39977 48.4065 6.02967C48.2948 5.65957 47.9042 5.45012 47.5341 5.56186L47.7364 6.23198L47.9387 6.90211ZM51.3449 4.45577C50.9724 4.55937 50.7545 4.94529 50.8581 5.31775C50.9617 5.69021 51.3476 5.90816 51.7201 5.80456L51.5325 5.13016L51.3449 4.45577ZM54.5667 5.04017C54.941 4.94335 55.1659 4.56145 55.0691 4.18717C54.9723 3.81289 54.5904 3.58797 54.2161 3.68479L54.3914 4.36248L54.5667 5.04017ZM58.0701 2.74074C57.6934 2.82774 57.4586 3.20363 57.5456 3.58031C57.6326 3.95699 58.0084 4.19183 58.3851 4.10483L58.2276 3.42278L58.0701 2.74074ZM61.2658 3.47077C61.6442 3.39163 61.8868 3.02071 61.8077 2.6423C61.7286 2.26388 61.3576 2.02128 60.9792 2.10042L61.1225 2.78559L61.2658 3.47077ZM64.8703 1.34474C64.4898 1.41291 64.2366 1.77666 64.3048 2.15721C64.3729 2.53775 64.7367 2.79097 65.1172 2.7228L64.9938 2.03377L64.8703 1.34474ZM68.0262 2.23511C68.4082 2.17548 68.6695 1.81749 68.6099 1.43552C68.5503 1.05354 68.1923 0.792233 67.8103 0.851862L67.9183 1.54349L68.0262 2.23511ZM71.7374 0.299645C71.3538 0.347636 71.0817 0.697517 71.1297 1.08113C71.1777 1.46473 71.5276 1.73681 71.9112 1.68882L71.8243 0.99423L71.7374 0.299645ZM74.8437 1.3563C75.2283 1.31719 75.5084 0.973691 75.4693 0.589075C75.4302 0.204459 75.0867 -0.0756287 74.702 -0.0365184L74.7729 0.65989L74.8437 1.3563ZM78.6543 -0.376974C78.2687 -0.349731 77.9782 -0.0150247 78.0054 0.370614C78.0326 0.756252 78.3673 1.04679 78.753 1.01955L78.7037 0.321286L78.6543 -0.376974ZM81.6917 0.845942C82.0779 0.827583 82.3761 0.499652 82.3577 0.113489C82.3393 -0.272674 82.0114 -0.570838 81.6253 -0.552478L81.6585 0.146732L81.6917 0.845942ZM85.5941 -0.680622C85.2076 -0.674004 84.8996 -0.355284 84.9062 0.031259C84.9128 0.417802 85.2315 0.725791 85.6181 0.719173L85.6061 0.0192755L85.5941 -0.680622ZM88.556 0.701822C88.9426 0.703852 89.2576 0.392101 89.2597 0.00550708C89.2617 -0.381087 88.9499 -0.696129 88.5633 -0.698158L88.5597 0.00183204L88.556 0.701822ZM92.5307 -0.618967C92.1443 -0.632318 91.8203 -0.329927 91.8069 0.0564418C91.7936 0.442811 92.096 0.766847 92.4824 0.780198L92.5065 0.0806155L92.5307 -0.618967ZM0 20.1404L0.0536876 20.8383C0.552091 20.8 1.04964 20.7551 1.54648 20.704L1.47486 20.0077L1.40324 19.3114C0.918074 19.3613 0.432484 19.405 -0.0536876 19.4424L0 20.1404ZM5.38658 19.4781L5.50163 20.1686C6.48167 20.0053 7.46042 19.8204 8.43901 19.6161L8.29596 18.9309L8.15291 18.2456C7.19169 18.4463 6.23164 18.6276 5.27152 18.7876L5.38658 19.4781ZM12.1433 18.0324L12.3174 18.7104C13.2738 18.4648 14.2316 18.2035 15.1917 17.9285L14.999 17.2555L14.8062 16.5826C13.8573 16.8544 12.912 17.1123 11.9692 17.3544L12.1433 18.0324ZM18.7773 16.1116L18.9891 16.7788C19.9274 16.4808 20.8693 16.1724 21.8159 15.8555L21.5936 15.1917L21.3714 14.528C20.4307 14.8429 19.4957 15.149 18.5654 15.4445L18.7773 16.1116ZM25.3266 13.9105L25.5579 14.5712C26.4838 14.247 27.4153 13.9169 28.3532 13.5827L28.1182 12.9233L27.8832 12.2639C26.9468 12.5976 26.0179 12.9268 25.0952 13.2499L25.3266 13.9105ZM31.8386 11.5921L32.0746 12.2511C32.9968 11.9209 33.9259 11.5888 34.863 11.2561L34.6288 10.5965L34.3947 9.9368C33.4557 10.2701 32.5252 10.6027 31.6027 10.9331L31.8386 11.5921ZM38.3518 9.29041L38.5805 9.95199C39.5043 9.63264 40.4363 9.31454 41.3774 8.99895L41.1549 8.33527L40.9323 7.67159C39.9865 7.98875 39.0503 8.30827 38.1231 8.62883L38.3518 9.29041ZM44.9079 7.10863L45.1199 7.77578C46.05 7.48031 46.9894 7.18871 47.9387 6.90211L47.7364 6.23198L47.5341 5.56186C46.5779 5.85053 45.6321 6.14413 44.696 6.44148L44.9079 7.10863ZM51.5325 5.13016L51.7201 5.80456C52.6588 5.54344 53.6075 5.28831 54.5667 5.04017L54.3914 4.36248L54.2161 3.68479C53.2483 3.93514 52.2915 4.19248 51.3449 4.45577L51.5325 5.13016ZM58.2276 3.42278L58.3851 4.10483C59.3348 3.88549 60.2949 3.67384 61.2658 3.47077L61.1225 2.78559L60.9792 2.10042C59.9985 2.30554 59.0289 2.51928 58.0701 2.74074L58.2276 3.42278ZM64.9938 2.03377L65.1172 2.7228C66.0761 2.55102 67.0456 2.38819 68.0262 2.23511L67.9183 1.54349L67.8103 0.851862C66.8191 1.00659 65.8393 1.17115 64.8703 1.34474L64.9938 2.03377ZM71.8243 0.99423L71.9112 1.68882C72.8779 1.56788 73.8552 1.45681 74.8437 1.3563L74.7729 0.65989L74.702 -0.0365184C73.7027 0.0650995 72.7146 0.177389 71.7374 0.299645L71.8243 0.99423ZM78.7037 0.321286L78.753 1.01955C79.7219 0.951095 80.7014 0.893027 81.6917 0.845942L81.6585 0.146732L81.6253 -0.552478C80.6241 -0.504879 79.6339 -0.446176 78.6543 -0.376974L78.7037 0.321286ZM85.6061 0.0192755L85.6181 0.719173C86.5871 0.702582 87.5663 0.696626 88.556 0.701822L88.5597 0.00183204L88.5633 -0.698158C87.5632 -0.703409 86.5735 -0.697391 85.5941 -0.680622L85.6061 0.0192755ZM92.5065 0.0806155L92.4824 0.780198C92.9751 0.797224 93.4704 0.817022 93.9682 0.839652L94 0.140374L94.0318 -0.558904C93.5288 -0.581764 93.0285 -0.601766 92.5307 -0.618967L92.5065 0.0806155Z" fill="#7a5a34" /></svg>
        </div>
        <MenuTab index={0} color="#d16a42" mobile={true} onNavigate={onNavigate} style={{ left: 11.7, top: 56, width: 334.3, height: 52.5 }} />
        <MenuTab index={1} color="#1d5bb5" mobile={true} onNavigate={onNavigate} style={{ left: 12, top: 116, width: 334, height: 50, transformOrigin: "0 0", transform: "matrix(0.99995, 0.01047, -0.01047, 0.99995, 0, 0)" }} />
        <MenuTab index={2} color="#f26b1d" mobile={true} onNavigate={onNavigate} style={{ left: 12, top: 176, width: 334, height: 50, transformOrigin: "0 0", transform: "matrix(0.99996, -0.00873, 0.00873, 0.99996, 0, 0)" }} />
        <MenuTab index={3} color="#e2a90f" mobile={true} onNavigate={onNavigate} style={{ left: 12, top: 236, width: 334, height: 50, transformOrigin: "0 0", transform: "matrix(0.99998, 0.00698, -0.00698, 0.99998, 0, 0)" }} />
        <MenuTab index={4} color="#1f7a3d" mobile={true} onNavigate={onNavigate} style={{ left: 12, top: 296, width: 334, height: 50, transformOrigin: "0 0", transform: "matrix(0.99993, -0.01222, 0.01222, 0.99993, 0, 0)" }} />
        <MenuTab index={5} color="#7b5ea7" mobile={true} onNavigate={onNavigate} style={{ left: 12, top: 356, width: 334, height: 50, transformOrigin: "0 0", transform: "matrix(0.99996, 0.00873, -0.00873, 0.99996, 0, 0)" }} />
        <MenuTab index={6} color="#b95534" mobile={true} onNavigate={onNavigate} style={{ left: 12, top: 416, width: 334, height: 50, transformOrigin: "0 0", transform: "matrix(0.99998, -0.00698, 0.00698, 0.99998, 0, 0)" }} />
        <div className="absolute" style={{ left: 150, top: 478, width: 190, height: 84, transformOrigin: "0 0", transform: "matrix(0.99863, -0.05234, 0.05234, 0.99863, 0, 0)", backgroundColor: "#f7e08a", boxShadow: "0px 6px 10px 0px rgba(64,41,20,0.22)" }}>
          <p className="absolute" style={{ left: 12, top: 16, width: 166, height: 46, fontFamily: "var(--font-caveat)", fontWeight: 700, fontSize: 21, lineHeight: "23px", color: "#3b3a6b", whiteSpace: "pre-wrap", textAlign: "center" }}>Not sure which page? Ask at reception.</p>
        </div>
        <div className="absolute" style={{ left: 214, top: 468, width: 64, height: 18, transformOrigin: "0 0", transform: "matrix(0.99452, 0.10453, -0.10453, 0.99452, 0, 0)", backgroundColor: "rgba(233,184,166,0.85)" }} />
        <div className="absolute" style={{ left: 6, top: 470, width: 120, height: 108, transformOrigin: "0 0", transform: "matrix(0.99027, 0.13917, -0.13917, 0.99027, 0, 0)", backgroundImage: "url(/images/website/menu/prop-mug.webp)", backgroundSize: "contain", backgroundPosition: "center", backgroundRepeat: "no-repeat" }} />
      </div>
      <div data-menu="part" className="absolute" style={{ left: 12, top: 782, width: 366, height: 1124 }}>
        <div className="absolute" style={{ left: 14, top: 14, width: 350, height: 1094, transformOrigin: "0 0", transform: "matrix(0.9997, -0.02443, 0.02443, 0.9997, 0, 0)", backgroundColor: "#efe2c6", boxShadow: "0px 4px 10px 0px rgba(64,41,20,0.18)" }} />
        <div className="absolute" style={{ left: 6, top: 6, width: 354, height: 1094, transformOrigin: "0 0", transform: "matrix(0.99985, 0.01745, -0.01745, 0.99985, 0, 0)", backgroundColor: "#f6efdc", boxShadow: "0px 3px 8px 0px rgba(64,41,20,0.16)" }} />
        <div className="absolute" style={{ left: 4, top: 8, width: 358, height: 1094, backgroundImage: "url(/images/website/menu/paper-50.webp)", backgroundSize: "cover", backgroundPosition: "center", backgroundBlendMode: "multiply", backgroundColor: "#fbf3e6", boxShadow: "0px 8px 16px 0px rgba(64,41,20,0.22)" }}>
          <div className="absolute" style={{ left: 20, top: 24, width: 318, height: 52 }}>
            <p className="absolute" style={{ left: 0, top: 6, width: 85, height: 15, fontFamily: "var(--font-typewriter)", fontWeight: 700, fontSize: 13, lineHeight: "14.6px", color: "#2b2825", whiteSpace: "pre", letterSpacing: 3.2 }}>SERVICES</p>
            <p className="absolute" style={{ left: 186, top: 0, width: 132, height: 25, fontFamily: "var(--font-serif-roman)", fontWeight: 400, fontSize: 19, lineHeight: "24.7px", color: "#b95534", whiteSpace: "pre", fontStyle: "italic" }}>Ten desks, one roof.</p>
            <div className="absolute" style={{ left: 0, top: 34, width: 318, height: 2, backgroundColor: "#2b2825" }} />
            <div className="absolute" style={{ left: 0, top: 39, width: 318, height: 0.75, backgroundColor: "#2b2825" }} />
          </div>
          <MenuServiceGrid variant="mobile" onNavigate={onNavigate} />
          <div className="absolute" style={{ left: 20, top: 823, width: 10, height: 14 }} />
          <div className="absolute" style={{ left: 20, top: 837, width: 318, height: 235 }}>
            <div className="absolute" style={{ left: 4, top: 6, width: 314, height: 225, transformOrigin: "0 0", transform: "matrix(0.99978, 0.02094, -0.02094, 0.99978, 0, 0)", backgroundColor: "#b95534", borderRadius: 6 }} />
            <Link href="/services/creative-agency" onClick={onNavigate} aria-label="Creative Agency: learn more" data-service="feature" className="absolute group transition-[translate] duration-300 hover:-translate-y-0.5" style={{ left: 0, top: 0, width: 318, height: 225, backgroundImage: "url(/images/website/menu/paper-22.webp)", backgroundSize: "cover", backgroundPosition: "center", backgroundBlendMode: "multiply", backgroundColor: "#d16a42", borderRadius: 6, boxShadow: "0px 6px 12px 0px rgba(64,41,20,0.25)" }}>
              <div className="absolute" style={{ left: 20, top: 20, width: 48, height: 48, backgroundColor: "#fbf3e6", borderRadius: 10 }}>
                <div className="absolute" style={{ left: 10, top: 10, width: 28, height: 28, overflow: "hidden" }}>
                  <svg aria-hidden="true" className="absolute" viewBox="0 0 7 3.5" style={{ left: 10.5, top: 21, width: 7, height: 3.5, overflow: "visible" }}><path d="M0 -1.05C-0.579899 -1.05 -1.05 -0.579899 -1.05 0C-1.05 0.579899 -0.579899 1.05 0 1.05L0 0L0 -1.05ZM7 1.05C7.5799 1.05 8.05 0.579899 8.05 0C8.05 -0.579899 7.5799 -1.05 7 -1.05L7 0L7 1.05ZM1.16667 2.45C0.586768 2.45 0.116667 2.9201 0.116667 3.5C0.116667 4.0799 0.586768 4.55 1.16667 4.55L1.16667 3.5L1.16667 2.45ZM5.83333 4.55C6.41323 4.55 6.88333 4.0799 6.88333 3.5C6.88333 2.9201 6.41323 2.45 5.83333 2.45L5.83333 3.5L5.83333 4.55ZM0 0L0 1.05L7 1.05L7 0L7 -1.05L0 -1.05L0 0ZM1.16667 3.5L1.16667 4.55L5.83333 4.55L5.83333 3.5L5.83333 2.45L1.16667 2.45L1.16667 3.5Z" fill="#d16a42" /></svg>
                  <svg aria-hidden="true" className="absolute" viewBox="0 0 14.09 15.17" style={{ left: 6.96, top: 3.5, width: 14.09, height: 15.17, overflow: "visible" }}><path d="M7.04376 0.000136858L7.03719 1.0502L7.05032 1.05012L7.04376 0.000136858ZM2.96043 12.7168L3.63262 11.9102C3.61122 11.8923 3.58911 11.8754 3.56636 11.8593L2.96043 12.7168ZM4.12709 15.1668L3.07709 15.1668C3.07709 15.7467 3.54719 16.2168 4.12709 16.2168L4.12709 15.1668ZM9.96043 15.1668L9.96043 16.2168C10.5403 16.2168 11.0104 15.7467 11.0104 15.1668L9.96043 15.1668ZM11.1271 12.7168L10.5212 11.8593C10.4984 11.8754 10.4763 11.8923 10.4549 11.9102L11.1271 12.7168ZM7.04376 0.000136858L7.05032 -1.04984C5.33701 -1.06055 3.66496 -0.524334 2.27743 0.480811L2.89342 1.33114L3.5094 2.18147C4.53497 1.43854 5.77083 1.0422 7.0372 1.05012L7.04376 0.000136858ZM2.89342 1.33114L2.27743 0.480811C0.889896 1.48595 -0.140745 2.90759 -0.664561 4.5389L0.335164 4.85992L1.33489 5.18093C1.72206 3.97518 2.48384 2.9244 3.5094 2.18147L2.89342 1.33114ZM0.335164 4.85992L-0.664561 4.5389C-1.18838 6.17022 -1.17804 7.92611 -0.635062 9.55114L0.360816 9.21838L1.35669 8.88563C0.955359 7.68451 0.947721 6.38668 1.33489 5.18093L0.335164 4.85992ZM0.360816 9.21838L-0.635062 9.55114C-0.0920811 11.1762 0.955221 12.5856 2.35449 13.5743L2.96043 12.7168L3.56636 11.8593C2.53212 11.1285 1.75803 10.0867 1.35669 8.88563L0.360816 9.21838ZM2.96043 12.7168L2.28823 13.5234C2.79878 13.9489 3.07709 14.4881 3.07709 15.0501L4.12709 15.0501L5.17709 15.0501C5.17709 13.7455 4.52207 12.6514 3.63262 11.9102L2.96043 12.7168ZM4.12709 15.0501L3.07709 15.0501L3.07709 15.1668L4.12709 15.1668L5.17709 15.1668L5.17709 15.0501L4.12709 15.0501ZM4.12709 15.1668L4.12709 16.2168L9.96043 16.2168L9.96043 15.1668L9.96043 14.1168L4.12709 14.1168L4.12709 15.1668ZM9.96043 15.1668L11.0104 15.1668L11.0104 15.0501L9.96043 15.0501L8.91043 15.0501L8.91043 15.1668L9.96043 15.1668ZM9.96043 15.0501L11.0104 15.0501C11.0104 14.4881 11.2887 13.9489 11.7993 13.5234L11.1271 12.7168L10.4549 11.9102C9.56544 12.6514 8.91043 13.7455 8.91043 15.0501L9.96043 15.0501ZM11.1271 12.7168L11.733 13.5743C13.1323 12.5856 14.1796 11.1762 14.7226 9.55114L13.7267 9.21838L12.7308 8.88563C12.3295 10.0867 11.5554 11.1285 10.5212 11.8593L11.1271 12.7168ZM13.7267 9.21838L14.7226 9.55114C15.2656 7.92611 15.2759 6.17022 14.7521 4.5389L13.7524 4.85992L12.7526 5.18093C13.1398 6.38668 13.1322 7.68451 12.7308 8.88563L13.7267 9.21838ZM13.7524 4.85992L14.7521 4.5389C14.2283 2.90759 13.1976 1.48595 11.8101 0.480811L11.1941 1.33114L10.5781 2.18147C11.6037 2.9244 12.3655 3.97518 12.7526 5.18093L13.7524 4.85992ZM11.1941 1.33114L11.8101 0.480811C10.4226 -0.524334 8.75051 -1.06055 7.0372 -1.04984L7.04376 0.000136858L7.05032 1.05012C8.31669 1.0422 9.55255 1.43854 10.5781 2.18147L11.1941 1.33114Z" fill="#d16a42" /></svg>
                </div>
              </div>
              <p className="absolute" style={{ left: 20, top: 80, width: 188, height: 29, fontFamily: "var(--font-instrument)", fontWeight: 700, fontSize: 24, lineHeight: "29.28px", color: "#ffffff", whiteSpace: "pre" }}>Creative Agency</p>
              <p className="absolute" style={{ left: 20, top: 114, width: 278, height: 60, fontFamily: "var(--font-inter)", fontWeight: 400, fontSize: 13, lineHeight: "19px", color: "#fff4ec", whiteSpace: "pre-wrap" }}>We craft brand identities and advertising campaigns in-house in Noida to help businesses stand out.</p>
              <p className="absolute" style={{ left: 20, top: 184, width: 94, height: 17, fontFamily: "var(--font-inter)", fontWeight: 700, fontSize: 14, lineHeight: "16.94px", color: "#ffffff", whiteSpace: "pre" }}>Learn more →</p>
              <div className="absolute" style={{ left: 20, top: 204, width: 94, height: 1.5, backgroundColor: "#fbf3e6" }} />
              <div className="absolute" style={{ left: 222, top: 22, width: 82, height: 76, transformOrigin: "0 0", transform: "matrix(0.99452, -0.10453, 0.10453, 0.99452, 0, 0)", backgroundColor: "#f7e08a", boxShadow: "0px 4px 6px 0px rgba(64,41,20,0.25)" }}>
                <p className="absolute" style={{ left: 7, top: 11, width: 68, height: 54, fontFamily: "var(--font-caveat)", fontWeight: 700, fontSize: 17, lineHeight: "18px", color: "#3b3a6b", whiteSpace: "pre-wrap", textAlign: "center" }}>Made in Noida since 2008</p>
              </div>
            </Link>
          </div>
        </div>
      </div>
      <div data-menu="part" className="absolute" style={{ left: 0, top: 1916, width: 390, height: 275 }}>
        <div className="absolute" style={{ left: 18, top: 6, width: 236, height: 34, transformOrigin: "0 0", transform: "matrix(0.99966, 0.02618, -0.02618, 0.99966, 0, 0)", backgroundColor: "#2b2825", boxShadow: "0px 3px 6px 0px rgba(64,41,20,0.25)" }}>
          <p className="absolute" style={{ left: 16, top: 9, width: 206, height: 15, fontFamily: "var(--font-typewriter)", fontWeight: 700, fontSize: 13, lineHeight: "14.6px", color: "#fbf3e6", whiteSpace: "pre", letterSpacing: 2.6 }}>LATEST FROM THE BLOG</p>
        </div>
        <div data-lenis-prevent className="absolute overflow-x-auto overflow-y-hidden [scrollbar-width:none] [&::-webkit-scrollbar]:hidden" style={{ left: 0, top: 46, width: 390, height: 205 }}>
          <div className="relative" style={{ width: 1336, height: 205 }}>
            <div className="absolute" style={{ left: 18, top: 16, width: 1300, height: 173 }}>
            <Link href="/blog" onClick={onNavigate} className="absolute transition-[translate,box-shadow] duration-300 hover:-translate-y-1" style={{ left: 0, top: 8, width: 236, height: 127, transformOrigin: "0 0", transform: "matrix(0.99978, 0.02094, -0.02094, 0.99978, 0, 0)", backgroundImage: "url(/images/website/menu/paper-45.webp)", backgroundSize: "cover", backgroundPosition: "center", backgroundBlendMode: "multiply", backgroundColor: "#fffdf7", boxShadow: "0px 4px 8px 0px rgba(64,41,20,0.2)" }}>
              <p className="absolute" style={{ left: 16, top: 22, width: 194, height: 12, fontFamily: "var(--font-typewriter)", fontWeight: 700, fontSize: 11, lineHeight: "12.35px", color: "#c23b22", whiteSpace: "pre", letterSpacing: 1.2 }}>REAL ESTATE · 01 NOV 2026</p>
              <p className="absolute" style={{ left: 16, top: 42, width: 204, height: 44, fontFamily: "var(--font-instrument)", fontWeight: 700, fontSize: 17, lineHeight: "22px", color: "#2b2825", whiteSpace: "pre-wrap" }}>Creative marketing for real estate</p>
              <p className="absolute" style={{ left: 16, top: 96, width: 46, height: 15, fontFamily: "var(--font-inter)", fontWeight: 700, fontSize: 12.5, lineHeight: "15.13px", color: "#2b2825", whiteSpace: "pre" }}>Read →</p>
            </Link>
            <div className="absolute" style={{ left: 110, top: 0, width: 16, height: 16 }}>
              <div className="absolute" style={{ left: 0, top: 0, width: 16, height: 16, backgroundColor: "#d9472b", borderRadius: "50%", boxShadow: "0px 3px 3px 0px rgba(64,41,20,0.35)" }} />
              <div className="absolute" style={{ left: 4, top: 3, width: 5, height: 5, backgroundColor: "rgba(255,255,255,0.55)", borderRadius: "50%" }} />
            </div>
            <Link href="/blog" onClick={onNavigate} className="absolute transition-[translate,box-shadow] duration-300 hover:-translate-y-1" style={{ left: 252, top: 8, width: 236, height: 149, transformOrigin: "0 0", transform: "matrix(0.99985, -0.01745, 0.01745, 0.99985, 0, 0)", backgroundImage: "url(/images/website/menu/paper-45.webp)", backgroundSize: "cover", backgroundPosition: "center", backgroundBlendMode: "multiply", backgroundColor: "#f8f0df", boxShadow: "0px 4px 8px 0px rgba(64,41,20,0.2)" }}>
              <p className="absolute" style={{ left: 16, top: 22, width: 155, height: 12, fontFamily: "var(--font-typewriter)", fontWeight: 700, fontSize: 11, lineHeight: "12.35px", color: "#c23b22", whiteSpace: "pre", letterSpacing: 1.2 }}>AGENCY · 24 OCT 2026</p>
              <p className="absolute" style={{ left: 16, top: 42, width: 204, height: 66, fontFamily: "var(--font-instrument)", fontWeight: 700, fontSize: 17, lineHeight: "22px", color: "#2b2825", whiteSpace: "pre-wrap" }}>How to find the right creative digital marketing agency</p>
              <p className="absolute" style={{ left: 16, top: 118, width: 46, height: 15, fontFamily: "var(--font-inter)", fontWeight: 700, fontSize: 12.5, lineHeight: "15.13px", color: "#2b2825", whiteSpace: "pre" }}>Read →</p>
            </Link>
            <div className="absolute" style={{ left: 362, top: 0, width: 16, height: 16 }}>
              <div className="absolute" style={{ left: 0, top: 0, width: 16, height: 16, backgroundColor: "#1d5bb5", borderRadius: "50%", boxShadow: "0px 3px 3px 0px rgba(64,41,20,0.35)" }} />
              <div className="absolute" style={{ left: 4, top: 3, width: 5, height: 5, backgroundColor: "rgba(255,255,255,0.55)", borderRadius: "50%" }} />
            </div>
            <Link href="/blog" onClick={onNavigate} className="absolute transition-[translate,box-shadow] duration-300 hover:-translate-y-1" style={{ left: 504, top: 8, width: 236, height: 127, transformOrigin: "0 0", transform: "matrix(0.9999, 0.01396, -0.01396, 0.9999, 0, 0)", backgroundImage: "url(/images/website/menu/paper-45.webp)", backgroundSize: "cover", backgroundPosition: "center", backgroundBlendMode: "multiply", backgroundColor: "#f8f0df", boxShadow: "0px 4px 8px 0px rgba(64,41,20,0.2)" }}>
              <p className="absolute" style={{ left: 16, top: 22, width: 147, height: 12, fontFamily: "var(--font-typewriter)", fontWeight: 700, fontSize: 11, lineHeight: "12.35px", color: "#c23b22", whiteSpace: "pre", letterSpacing: 1.2 }}>RADIO · 17 OCT 2026</p>
              <p className="absolute" style={{ left: 16, top: 42, width: 204, height: 44, fontFamily: "var(--font-instrument)", fontWeight: 700, fontSize: 17, lineHeight: "22px", color: "#2b2825", whiteSpace: "pre-wrap" }}>Why a good jingle still beats a big budget</p>
              <p className="absolute" style={{ left: 16, top: 96, width: 46, height: 15, fontFamily: "var(--font-inter)", fontWeight: 700, fontSize: 12.5, lineHeight: "15.13px", color: "#2b2825", whiteSpace: "pre" }}>Read →</p>
            </Link>
            <div className="absolute" style={{ left: 614, top: 0, width: 16, height: 16 }}>
              <div className="absolute" style={{ left: 0, top: 0, width: 16, height: 16, backgroundColor: "#e2a90f", borderRadius: "50%", boxShadow: "0px 3px 3px 0px rgba(64,41,20,0.35)" }} />
              <div className="absolute" style={{ left: 4, top: 3, width: 5, height: 5, backgroundColor: "rgba(255,255,255,0.55)", borderRadius: "50%" }} />
            </div>
            <Link href="/blog" onClick={onNavigate} className="absolute transition-[translate,box-shadow] duration-300 hover:-translate-y-1" style={{ left: 756, top: 8, width: 236, height: 149, transformOrigin: "0 0", transform: "matrix(0.99982, -0.0192, 0.0192, 0.99982, 0, 0)", backgroundImage: "url(/images/website/menu/paper-45.webp)", backgroundSize: "cover", backgroundPosition: "center", backgroundBlendMode: "multiply", backgroundColor: "#f8f0df", boxShadow: "0px 4px 8px 0px rgba(64,41,20,0.2)" }}>
              <p className="absolute" style={{ left: 16, top: 22, width: 155, height: 12, fontFamily: "var(--font-typewriter)", fontWeight: 700, fontSize: 11, lineHeight: "12.35px", color: "#c23b22", whiteSpace: "pre", letterSpacing: 1.2 }}>EVENTS · 09 OCT 2026</p>
              <p className="absolute" style={{ left: 16, top: 42, width: 204, height: 66, fontFamily: "var(--font-instrument)", fontWeight: 700, fontSize: 17, lineHeight: "22px", color: "#2b2825", whiteSpace: "pre-wrap" }}>What makes a product launch worth showing up for</p>
              <p className="absolute" style={{ left: 16, top: 118, width: 46, height: 15, fontFamily: "var(--font-inter)", fontWeight: 700, fontSize: 12.5, lineHeight: "15.13px", color: "#2b2825", whiteSpace: "pre" }}>Read →</p>
            </Link>
            <div className="absolute" style={{ left: 866, top: 0, width: 16, height: 16 }}>
              <div className="absolute" style={{ left: 0, top: 0, width: 16, height: 16, backgroundColor: "#1f7a3d", borderRadius: "50%", boxShadow: "0px 3px 3px 0px rgba(64,41,20,0.35)" }} />
              <div className="absolute" style={{ left: 4, top: 3, width: 5, height: 5, backgroundColor: "rgba(255,255,255,0.55)", borderRadius: "50%" }} />
            </div>
            <Link href="/blog" onClick={onNavigate} className="absolute transition-[translate,box-shadow] duration-300 hover:-translate-y-1" style={{ left: 1008, top: 8, width: 236, height: 127, transformOrigin: "0 0", transform: "matrix(0.99985, 0.01745, -0.01745, 0.99985, 0, 0)", backgroundImage: "url(/images/website/menu/paper-45.webp)", backgroundSize: "cover", backgroundPosition: "center", backgroundBlendMode: "multiply", backgroundColor: "#f8f0df", boxShadow: "0px 4px 8px 0px rgba(64,41,20,0.2)" }}>
              <p className="absolute" style={{ left: 16, top: 22, width: 163, height: 12, fontFamily: "var(--font-typewriter)", fontWeight: 700, fontSize: 11, lineHeight: "12.35px", color: "#c23b22", whiteSpace: "pre", letterSpacing: 1.2 }}>DIGITAL · 02 OCT 2026</p>
              <p className="absolute" style={{ left: 16, top: 42, width: 204, height: 44, fontFamily: "var(--font-instrument)", fontWeight: 700, fontSize: 17, lineHeight: "22px", color: "#2b2825", whiteSpace: "pre-wrap" }}>Reels that sell: short videos for local brands</p>
              <p className="absolute" style={{ left: 16, top: 96, width: 46, height: 15, fontFamily: "var(--font-inter)", fontWeight: 700, fontSize: 12.5, lineHeight: "15.13px", color: "#2b2825", whiteSpace: "pre" }}>Read →</p>
            </Link>
            <div className="absolute" style={{ left: 1118, top: 0, width: 16, height: 16 }}>
              <div className="absolute" style={{ left: 0, top: 0, width: 16, height: 16, backgroundColor: "#f26b1d", borderRadius: "50%", boxShadow: "0px 3px 3px 0px rgba(64,41,20,0.35)" }} />
              <div className="absolute" style={{ left: 4, top: 3, width: 5, height: 5, backgroundColor: "rgba(255,255,255,0.55)", borderRadius: "50%" }} />
            </div>
            </div>
          </div>
        </div>
        <div className="absolute" style={{ left: 20, top: 249, width: 80, height: 8 }}>
          <div className="absolute" style={{ left: 0, top: 0, width: 8, height: 8, backgroundColor: "#2b2825", borderRadius: "50%" }} />
          <div className="absolute" style={{ left: 16, top: 0, width: 8, height: 8, backgroundColor: "rgba(138,106,67,0.4)", borderRadius: "50%" }} />
          <div className="absolute" style={{ left: 32, top: 0, width: 8, height: 8, backgroundColor: "rgba(138,106,67,0.4)", borderRadius: "50%" }} />
          <div className="absolute" style={{ left: 48, top: 0, width: 8, height: 8, backgroundColor: "rgba(138,106,67,0.4)", borderRadius: "50%" }} />
          <div className="absolute" style={{ left: 64, top: 0, width: 8, height: 8, backgroundColor: "rgba(138,106,67,0.4)", borderRadius: "50%" }} />
        </div>
        <p className="absolute" style={{ left: 254, top: 239, width: 123, height: 25, fontFamily: "var(--font-caveat)", fontWeight: 700, fontSize: 20, lineHeight: "25.2px", color: "#3d3026", whiteSpace: "pre" }}>swipe for more →</p>
      </div>
      <div data-menu="part" className="absolute" style={{ left: 20, top: 2211, width: 350, height: 605 }}>
        <div className="absolute" style={{ left: 24, top: 6, width: 300, height: 170, transformOrigin: "0 0", transform: "matrix(0.99756, -0.06976, 0.06976, 0.99756, 0, 0)", backgroundColor: "#f3ead6", overflow: "hidden", boxShadow: "0px 5px 10px 0px rgba(64,41,20,0.22)" }}>
          <div className="absolute" style={{ left: -72, top: -10, width: 9, height: 14, transformOrigin: "0 0", transform: "matrix(0.76604, 0.64279, -0.64279, 0.76604, 0, 0)", backgroundColor: "#d9472b" }} />
          <div className="absolute" style={{ left: -54, top: -10, width: 9, height: 14, transformOrigin: "0 0", transform: "matrix(0.76604, 0.64279, -0.64279, 0.76604, 0, 0)", backgroundColor: "#1d5bb5" }} />
          <div className="absolute" style={{ left: -36, top: -10, width: 9, height: 14, transformOrigin: "0 0", transform: "matrix(0.76604, 0.64279, -0.64279, 0.76604, 0, 0)", backgroundColor: "#d9472b" }} />
          <div className="absolute" style={{ left: -18, top: -10, width: 9, height: 14, transformOrigin: "0 0", transform: "matrix(0.76604, 0.64279, -0.64279, 0.76604, 0, 0)", backgroundColor: "#1d5bb5" }} />
          <div className="absolute" style={{ left: 0, top: -10, width: 9, height: 14, transformOrigin: "0 0", transform: "matrix(0.76604, 0.64279, -0.64279, 0.76604, 0, 0)", backgroundColor: "#d9472b" }} />
          <div className="absolute" style={{ left: 18, top: -10, width: 9, height: 14, transformOrigin: "0 0", transform: "matrix(0.76604, 0.64279, -0.64279, 0.76604, 0, 0)", backgroundColor: "#1d5bb5" }} />
          <div className="absolute" style={{ left: 36, top: -10, width: 9, height: 14, transformOrigin: "0 0", transform: "matrix(0.76604, 0.64279, -0.64279, 0.76604, 0, 0)", backgroundColor: "#d9472b" }} />
          <div className="absolute" style={{ left: 54, top: -10, width: 9, height: 14, transformOrigin: "0 0", transform: "matrix(0.76604, 0.64279, -0.64279, 0.76604, 0, 0)", backgroundColor: "#1d5bb5" }} />
          <div className="absolute" style={{ left: 72, top: -10, width: 9, height: 14, transformOrigin: "0 0", transform: "matrix(0.76604, 0.64279, -0.64279, 0.76604, 0, 0)", backgroundColor: "#d9472b" }} />
          <div className="absolute" style={{ left: 90, top: -10, width: 9, height: 14, transformOrigin: "0 0", transform: "matrix(0.76604, 0.64279, -0.64279, 0.76604, 0, 0)", backgroundColor: "#1d5bb5" }} />
          <div className="absolute" style={{ left: 108, top: -10, width: 9, height: 14, transformOrigin: "0 0", transform: "matrix(0.76604, 0.64279, -0.64279, 0.76604, 0, 0)", backgroundColor: "#d9472b" }} />
          <div className="absolute" style={{ left: 126, top: -10, width: 9, height: 14, transformOrigin: "0 0", transform: "matrix(0.76604, 0.64279, -0.64279, 0.76604, 0, 0)", backgroundColor: "#1d5bb5" }} />
          <div className="absolute" style={{ left: 144, top: -10, width: 9, height: 14, transformOrigin: "0 0", transform: "matrix(0.76604, 0.64279, -0.64279, 0.76604, 0, 0)", backgroundColor: "#d9472b" }} />
          <div className="absolute" style={{ left: 162, top: -10, width: 9, height: 14, transformOrigin: "0 0", transform: "matrix(0.76604, 0.64279, -0.64279, 0.76604, 0, 0)", backgroundColor: "#1d5bb5" }} />
          <div className="absolute" style={{ left: 180, top: -10, width: 9, height: 14, transformOrigin: "0 0", transform: "matrix(0.76604, 0.64279, -0.64279, 0.76604, 0, 0)", backgroundColor: "#d9472b" }} />
          <div className="absolute" style={{ left: 198, top: -10, width: 9, height: 14, transformOrigin: "0 0", transform: "matrix(0.76604, 0.64279, -0.64279, 0.76604, 0, 0)", backgroundColor: "#1d5bb5" }} />
          <div className="absolute" style={{ left: 216, top: -10, width: 9, height: 14, transformOrigin: "0 0", transform: "matrix(0.76604, 0.64279, -0.64279, 0.76604, 0, 0)", backgroundColor: "#d9472b" }} />
          <div className="absolute" style={{ left: 234, top: -10, width: 9, height: 14, transformOrigin: "0 0", transform: "matrix(0.76604, 0.64279, -0.64279, 0.76604, 0, 0)", backgroundColor: "#1d5bb5" }} />
          <div className="absolute" style={{ left: 252, top: -10, width: 9, height: 14, transformOrigin: "0 0", transform: "matrix(0.76604, 0.64279, -0.64279, 0.76604, 0, 0)", backgroundColor: "#d9472b" }} />
          <div className="absolute" style={{ left: 270, top: -10, width: 9, height: 14, transformOrigin: "0 0", transform: "matrix(0.76604, 0.64279, -0.64279, 0.76604, 0, 0)", backgroundColor: "#1d5bb5" }} />
          <div className="absolute" style={{ left: 288, top: -10, width: 9, height: 14, transformOrigin: "0 0", transform: "matrix(0.76604, 0.64279, -0.64279, 0.76604, 0, 0)", backgroundColor: "#d9472b" }} />
          <div className="absolute" style={{ left: 306, top: -10, width: 9, height: 14, transformOrigin: "0 0", transform: "matrix(0.76604, 0.64279, -0.64279, 0.76604, 0, 0)", backgroundColor: "#1d5bb5" }} />
          <div className="absolute" style={{ left: 324, top: -10, width: 9, height: 14, transformOrigin: "0 0", transform: "matrix(0.76604, 0.64279, -0.64279, 0.76604, 0, 0)", backgroundColor: "#d9472b" }} />
          <div className="absolute" style={{ left: 342, top: -10, width: 9, height: 14, transformOrigin: "0 0", transform: "matrix(0.76604, 0.64279, -0.64279, 0.76604, 0, 0)", backgroundColor: "#1d5bb5" }} />
          <div className="absolute" style={{ left: 360, top: -10, width: 9, height: 14, transformOrigin: "0 0", transform: "matrix(0.76604, 0.64279, -0.64279, 0.76604, 0, 0)", backgroundColor: "#d9472b" }} />
          <div className="absolute" style={{ left: 378, top: -10, width: 9, height: 14, transformOrigin: "0 0", transform: "matrix(0.76604, 0.64279, -0.64279, 0.76604, 0, 0)", backgroundColor: "#1d5bb5" }} />
          <div className="absolute" style={{ left: 396, top: -10, width: 9, height: 14, transformOrigin: "0 0", transform: "matrix(0.76604, 0.64279, -0.64279, 0.76604, 0, 0)", backgroundColor: "#d9472b" }} />
          <div className="absolute" style={{ left: 414, top: -10, width: 9, height: 14, transformOrigin: "0 0", transform: "matrix(0.76604, 0.64279, -0.64279, 0.76604, 0, 0)", backgroundColor: "#1d5bb5" }} />
          <div className="absolute" style={{ left: 432, top: -10, width: 9, height: 14, transformOrigin: "0 0", transform: "matrix(0.76604, 0.64279, -0.64279, 0.76604, 0, 0)", backgroundColor: "#d9472b" }} />
          <div className="absolute" style={{ left: 450, top: -10, width: 9, height: 14, transformOrigin: "0 0", transform: "matrix(0.76604, 0.64279, -0.64279, 0.76604, 0, 0)", backgroundColor: "#1d5bb5" }} />
          <div className="absolute" style={{ left: 468, top: -10, width: 9, height: 14, transformOrigin: "0 0", transform: "matrix(0.76604, 0.64279, -0.64279, 0.76604, 0, 0)", backgroundColor: "#d9472b" }} />
          <div className="absolute" style={{ left: 486, top: -10, width: 9, height: 14, transformOrigin: "0 0", transform: "matrix(0.76604, 0.64279, -0.64279, 0.76604, 0, 0)", backgroundColor: "#1d5bb5" }} />
          <div className="absolute" style={{ left: 504, top: -10, width: 9, height: 14, transformOrigin: "0 0", transform: "matrix(0.76604, 0.64279, -0.64279, 0.76604, 0, 0)", backgroundColor: "#d9472b" }} />
          <div className="absolute" style={{ left: 522, top: -10, width: 9, height: 14, transformOrigin: "0 0", transform: "matrix(0.76604, 0.64279, -0.64279, 0.76604, 0, 0)", backgroundColor: "#1d5bb5" }} />
          <div className="absolute" style={{ left: 540, top: -10, width: 9, height: 14, transformOrigin: "0 0", transform: "matrix(0.76604, 0.64279, -0.64279, 0.76604, 0, 0)", backgroundColor: "#d9472b" }} />
          <div className="absolute" style={{ left: 558, top: -10, width: 9, height: 14, transformOrigin: "0 0", transform: "matrix(0.76604, 0.64279, -0.64279, 0.76604, 0, 0)", backgroundColor: "#1d5bb5" }} />
          <div className="absolute" style={{ left: 576, top: -10, width: 9, height: 14, transformOrigin: "0 0", transform: "matrix(0.76604, 0.64279, -0.64279, 0.76604, 0, 0)", backgroundColor: "#d9472b" }} />
          <div className="absolute" style={{ left: 594, top: -10, width: 9, height: 14, transformOrigin: "0 0", transform: "matrix(0.76604, 0.64279, -0.64279, 0.76604, 0, 0)", backgroundColor: "#1d5bb5" }} />
          <div className="absolute" style={{ left: 612, top: -10, width: 9, height: 14, transformOrigin: "0 0", transform: "matrix(0.76604, 0.64279, -0.64279, 0.76604, 0, 0)", backgroundColor: "#d9472b" }} />
          <div className="absolute" style={{ left: 630, top: -10, width: 9, height: 14, transformOrigin: "0 0", transform: "matrix(0.76604, 0.64279, -0.64279, 0.76604, 0, 0)", backgroundColor: "#1d5bb5" }} />
          <div className="absolute" style={{ left: 0, top: 4, width: 300, height: 90, overflow: "hidden" }}>
            <svg aria-hidden="true" className="absolute" viewBox="0 0 296 80" style={{ left: 2, top: 2, width: 296, height: 80, overflow: "visible" }}><path d="M148 80L147.524 80.8797L148 81.1367L148.476 80.8797L148 80ZM0 0L-0.475517 0.879707L147.524 80.8797L148 80L148.476 79.1203L0.475517 -0.879707L0 0ZM148 80L148.476 80.8797L296.476 0.879707L296 0L295.524 -0.879707L147.524 79.1203L148 80Z" fill="#d8c7a4" /></svg>
          </div>
        </div>
        <LetterPad className="absolute" style={{ left: 0, top: 58, width: 340, height: 537, backgroundColor: "#fffdf6", boxShadow: "0px 8px 16px 0px rgba(64,41,20,0.25)" }}>
          <div className="absolute" style={{ left: 36, top: 42, width: 282, height: 85 }}>
            <p className="absolute" style={{ left: 0, top: 0, width: 192, height: 13, fontFamily: "var(--font-typewriter)", fontWeight: 700, fontSize: 12, lineHeight: "13.48px", color: "#2b2825", whiteSpace: "pre", letterSpacing: 2 }}>LETTERS TO THE EDITOR</p>
            <p className="absolute" style={{ left: 0, top: 21, width: 282, height: 50, fontFamily: "var(--font-serif-roman)", fontWeight: 400, fontSize: 21, lineHeight: "25px", color: "#3d3026", whiteSpace: "pre-wrap", fontStyle: "italic" }}>{"Tell us what you're making. We write back within a working day."}</p>
          </div>
          <div className="absolute" style={{ left: 36, top: 127, width: 282, height: 64 }}>
            <p className="absolute" style={{ left: 0, top: 10, width: 32, height: 12, fontFamily: "var(--font-typewriter)", fontWeight: 700, fontSize: 11, lineHeight: "12.35px", color: "#67625e", whiteSpace: "pre", letterSpacing: 1.6 }}>NAME</p>
            <div className="absolute" style={{ left: 0, top: 24, width: 282, height: 40 }}>
              <div className="absolute" style={{ left: 0, top: 34, width: 282, height: 1.2, backgroundColor: "#8fb3d9" }} />
              <PadField name="name" placeholder="Your name" multiline={false} style={{ fontFamily: "var(--font-caveat)", fontWeight: 700, fontSize: 21, color: "#a39a90" }} />
            </div>
          </div>
          <div className="absolute" style={{ left: 36, top: 191, width: 282, height: 64 }}>
            <p className="absolute" style={{ left: 0, top: 10, width: 40, height: 12, fontFamily: "var(--font-typewriter)", fontWeight: 700, fontSize: 11, lineHeight: "12.35px", color: "#67625e", whiteSpace: "pre", letterSpacing: 1.6 }}>PHONE</p>
            <div className="absolute" style={{ left: 0, top: 24, width: 282, height: 40 }}>
              <div className="absolute" style={{ left: 0, top: 34, width: 282, height: 1.2, backgroundColor: "#8fb3d9" }} />
              <PadField name="phone" placeholder="+91" multiline={false} style={{ fontFamily: "var(--font-caveat)", fontWeight: 700, fontSize: 21, color: "#a39a90" }} />
            </div>
          </div>
          <div className="absolute" style={{ left: 36, top: 255, width: 282, height: 64 }}>
            <p className="absolute" style={{ left: 0, top: 10, width: 40, height: 12, fontFamily: "var(--font-typewriter)", fontWeight: 700, fontSize: 11, lineHeight: "12.35px", color: "#67625e", whiteSpace: "pre", letterSpacing: 1.6 }}>EMAIL</p>
            <div className="absolute" style={{ left: 0, top: 24, width: 282, height: 40 }}>
              <div className="absolute" style={{ left: 0, top: 34, width: 282, height: 1.2, backgroundColor: "#8fb3d9" }} />
              <PadField name="email" placeholder="you@company.com" multiline={false} style={{ fontFamily: "var(--font-caveat)", fontWeight: 700, fontSize: 21, color: "#a39a90" }} />
            </div>
          </div>
          <div className="absolute" style={{ left: 36, top: 319, width: 282, height: 120 }}>
            <p className="absolute" style={{ left: 0, top: 10, width: 56, height: 12, fontFamily: "var(--font-typewriter)", fontWeight: 700, fontSize: 11, lineHeight: "12.35px", color: "#67625e", whiteSpace: "pre", letterSpacing: 1.6 }}>MESSAGE</p>
            <div className="absolute" style={{ left: 0, top: 24, width: 282, height: 96 }}>
              <div className="absolute" style={{ left: 0, top: 34, width: 282, height: 1.2, backgroundColor: "#8fb3d9" }} />
              <div className="absolute" style={{ left: 0, top: 64, width: 282, height: 1.2, backgroundColor: "#8fb3d9" }} />
              <div className="absolute" style={{ left: 0, top: 94, width: 282, height: 1.2, backgroundColor: "#8fb3d9" }} />
              <PadField name="message" placeholder="A few lines about your idea" multiline={true} style={{ fontFamily: "var(--font-caveat)", fontWeight: 700, fontSize: 21, color: "#a39a90" }} />
            </div>
          </div>
          <div className="absolute" style={{ left: 36, top: 439, width: 10, height: 20 }} />
          <PadSubmit className="absolute" style={{ left: 36, top: 459, width: 282, height: 52, backgroundImage: "linear-gradient(92.11deg, #d16a42 -9.23%, #d16a42 38.59%, #b95534 38.88%, #b95534 86.41%)", borderRadius: 26, boxShadow: "0px 6px 10px 0px rgba(64,41,20,0.25)" }}>
            <p className="absolute" style={{ left: 95, top: 17, width: 73, height: 19, fontFamily: "var(--font-inter)", fontWeight: 700, fontSize: 16, lineHeight: "19.36px", color: "#ffffff", whiteSpace: "pre" }}>Send it in</p>
            <div className="absolute" style={{ left: 176, top: 17, width: 18, height: 18, overflow: "hidden" }}>
              <svg aria-hidden="true" className="absolute" viewBox="0 0 15 15" style={{ left: 1.5, top: 1.5, width: 15, height: 15, overflow: "visible" }}><path d="M15 0L15.7079 0.247763C15.8031 -0.0241774 15.7341 -0.326602 15.5303 -0.53033C15.3266 -0.734058 15.0242 -0.803073 14.7522 -0.707894L15 0ZM9.75 15L9.06464 15.3046C9.18954 15.5856 9.47331 15.7619 9.78057 15.7494C10.0878 15.7368 10.3563 15.538 10.4579 15.2478L9.75 15ZM0 5.25L-0.247763 4.54211C-0.538013 4.64369 -0.736841 4.91217 -0.749377 5.21943C-0.761912 5.52669 -0.585614 5.81047 -0.304604 5.93536L0 5.25ZM15 0L14.4697 -0.53033L6.21967 7.71967L6.75 8.25L7.28033 8.78033L15.5303 0.53033L15 0ZM15 0L14.2921 -0.247763L9.04211 14.7522L9.75 15L10.4579 15.2478L15.7079 0.247763L15 0ZM9.75 15L10.4354 14.6954L7.43536 7.9454L6.75 8.25L6.06464 8.5546L9.06464 15.3046L9.75 15ZM6.75 8.25L7.0546 7.56464L0.304604 4.56464L0 5.25L-0.304604 5.93536L6.4454 8.93536L6.75 8.25ZM0 5.25L0.247763 5.95789L15.2478 0.707894L15 0L14.7522 -0.707894L-0.247763 4.54211L0 5.25Z" fill="#ffffff" /></svg>
            </div>
          </PadSubmit>
          <div className="absolute" style={{ left: 24, top: 0, width: 1.5, height: 537, backgroundColor: "#e58a80" }} />
          <div className="absolute" style={{ left: 26, top: -12, width: 12, height: 26 }}>
            <div className="absolute" style={{ left: 2, top: 16, width: 8, height: 8, backgroundColor: "#c9a472", borderRadius: "50%" }} />
            <div className="absolute" style={{ left: 3, top: 0, width: 6, height: 20, borderRadius: 3, boxSizing: "border-box", border: "2px solid #6b6b6b" }} />
          </div>
          <div className="absolute" style={{ left: 51, top: -12, width: 12, height: 26 }}>
            <div className="absolute" style={{ left: 2, top: 16, width: 8, height: 8, backgroundColor: "#c9a472", borderRadius: "50%" }} />
            <div className="absolute" style={{ left: 3, top: 0, width: 6, height: 20, borderRadius: 3, boxSizing: "border-box", border: "2px solid #6b6b6b" }} />
          </div>
          <div className="absolute" style={{ left: 76, top: -12, width: 12, height: 26 }}>
            <div className="absolute" style={{ left: 2, top: 16, width: 8, height: 8, backgroundColor: "#c9a472", borderRadius: "50%" }} />
            <div className="absolute" style={{ left: 3, top: 0, width: 6, height: 20, borderRadius: 3, boxSizing: "border-box", border: "2px solid #6b6b6b" }} />
          </div>
          <div className="absolute" style={{ left: 101, top: -12, width: 12, height: 26 }}>
            <div className="absolute" style={{ left: 2, top: 16, width: 8, height: 8, backgroundColor: "#c9a472", borderRadius: "50%" }} />
            <div className="absolute" style={{ left: 3, top: 0, width: 6, height: 20, borderRadius: 3, boxSizing: "border-box", border: "2px solid #6b6b6b" }} />
          </div>
          <div className="absolute" style={{ left: 126, top: -12, width: 12, height: 26 }}>
            <div className="absolute" style={{ left: 2, top: 16, width: 8, height: 8, backgroundColor: "#c9a472", borderRadius: "50%" }} />
            <div className="absolute" style={{ left: 3, top: 0, width: 6, height: 20, borderRadius: 3, boxSizing: "border-box", border: "2px solid #6b6b6b" }} />
          </div>
          <div className="absolute" style={{ left: 151, top: -12, width: 12, height: 26 }}>
            <div className="absolute" style={{ left: 2, top: 16, width: 8, height: 8, backgroundColor: "#c9a472", borderRadius: "50%" }} />
            <div className="absolute" style={{ left: 3, top: 0, width: 6, height: 20, borderRadius: 3, boxSizing: "border-box", border: "2px solid #6b6b6b" }} />
          </div>
          <div className="absolute" style={{ left: 176, top: -12, width: 12, height: 26 }}>
            <div className="absolute" style={{ left: 2, top: 16, width: 8, height: 8, backgroundColor: "#c9a472", borderRadius: "50%" }} />
            <div className="absolute" style={{ left: 3, top: 0, width: 6, height: 20, borderRadius: 3, boxSizing: "border-box", border: "2px solid #6b6b6b" }} />
          </div>
          <div className="absolute" style={{ left: 201, top: -12, width: 12, height: 26 }}>
            <div className="absolute" style={{ left: 2, top: 16, width: 8, height: 8, backgroundColor: "#c9a472", borderRadius: "50%" }} />
            <div className="absolute" style={{ left: 3, top: 0, width: 6, height: 20, borderRadius: 3, boxSizing: "border-box", border: "2px solid #6b6b6b" }} />
          </div>
          <div className="absolute" style={{ left: 226, top: -12, width: 12, height: 26 }}>
            <div className="absolute" style={{ left: 2, top: 16, width: 8, height: 8, backgroundColor: "#c9a472", borderRadius: "50%" }} />
            <div className="absolute" style={{ left: 3, top: 0, width: 6, height: 20, borderRadius: 3, boxSizing: "border-box", border: "2px solid #6b6b6b" }} />
          </div>
          <div className="absolute" style={{ left: 251, top: -12, width: 12, height: 26 }}>
            <div className="absolute" style={{ left: 2, top: 16, width: 8, height: 8, backgroundColor: "#c9a472", borderRadius: "50%" }} />
            <div className="absolute" style={{ left: 3, top: 0, width: 6, height: 20, borderRadius: 3, boxSizing: "border-box", border: "2px solid #6b6b6b" }} />
          </div>
          <div className="absolute" style={{ left: 276, top: -12, width: 12, height: 26 }}>
            <div className="absolute" style={{ left: 2, top: 16, width: 8, height: 8, backgroundColor: "#c9a472", borderRadius: "50%" }} />
            <div className="absolute" style={{ left: 3, top: 0, width: 6, height: 20, borderRadius: 3, boxSizing: "border-box", border: "2px solid #6b6b6b" }} />
          </div>
          <div className="absolute" style={{ left: 301, top: -12, width: 12, height: 26 }}>
            <div className="absolute" style={{ left: 2, top: 16, width: 8, height: 8, backgroundColor: "#c9a472", borderRadius: "50%" }} />
            <div className="absolute" style={{ left: 3, top: 0, width: 6, height: 20, borderRadius: 3, boxSizing: "border-box", border: "2px solid #6b6b6b" }} />
          </div>
        </LetterPad>
        <div className="absolute" style={{ left: 278, top: -4, width: 58, height: 68, transformOrigin: "0 0", transform: "matrix(0.99027, 0.13917, -0.13917, 0.99027, 0, 0)", backgroundColor: "#fbf3e6", boxSizing: "border-box", border: "3px dashed #c9a472", boxShadow: "0px 3px 5px 0px rgba(64,41,20,0.25)" }}>
          <div className="absolute" style={{ left: 6, top: 6, width: 46, height: 56, backgroundColor: "#1f7a3d" }}>
            <p className="absolute" style={{ left: 6, top: 8, width: 35, height: 18, fontFamily: "var(--font-instrument)", fontWeight: 700, fontSize: 15, lineHeight: "18.3px", color: "#fbf3e6", whiteSpace: "pre" }}>CTM</p>
            <p className="absolute" style={{ left: 10, top: 28, width: 27, height: 10, fontFamily: "var(--font-typewriter)", fontWeight: 700, fontSize: 9, lineHeight: "10.11px", color: "#f7e08a", whiteSpace: "pre", letterSpacing: 1.5 }}>POST</p>
            <p className="absolute" style={{ left: 9, top: 41, width: 28, height: 9, fontFamily: "var(--font-typewriter)", fontWeight: 400, fontSize: 8, lineHeight: "8.98px", color: "#fbf3e6", whiteSpace: "pre", letterSpacing: 1 }}>NOIDA</p>
          </div>
        </div>
      </div>
      <div data-menu="part" data-ticket className="absolute" style={{ left: 16, top: 2850, width: 358, height: 132, transformOrigin: "0 0", transform: "matrix(0.99996, -0.00873, 0.00873, 0.99996, 0, 0)", backgroundImage: "url(/images/website/menu/paper-50.webp)", backgroundSize: "cover", backgroundPosition: "center", backgroundBlendMode: "multiply", backgroundColor: "#fbf3e6", borderRadius: 4, boxShadow: "0px 6px 12px 0px rgba(64,41,20,0.22)" }}>
        <div className="absolute" style={{ left: -11, top: 55, width: 22, height: 22, backgroundColor: "#d5b68a", borderRadius: "50%" }} />
        <div className="absolute" style={{ left: 347, top: 55, width: 22, height: 22, backgroundColor: "#d5b68a", borderRadius: "50%" }} />
        <p className="absolute" style={{ left: 24, top: 20, width: 35, height: 13, fontFamily: "var(--font-typewriter)", fontWeight: 700, fontSize: 11.5, lineHeight: "12.92px", color: "#c23b22", whiteSpace: "pre", letterSpacing: 2.4 }}>CALL</p>
        <a href="tel:+917290002168" className="absolute transition-colors hover:text-[#d16a42]" style={{ left: 24, top: 38, width: 136, height: 21, fontFamily: "var(--font-instrument)", fontWeight: 700, fontSize: 17, lineHeight: "20.74px", color: "#2b2825", whiteSpace: "pre" }}>+91 72900 02168</a>
        <span aria-hidden="true" className="absolute" style={{ left: 189.25, top: 16, width: 1.5, height: 50, backgroundImage: "repeating-linear-gradient(180deg, #b38f5c 0 2px, transparent 2px 6px)" }} />
        <p className="absolute" style={{ left: 212, top: 20, width: 35, height: 13, fontFamily: "var(--font-typewriter)", fontWeight: 700, fontSize: 11.5, lineHeight: "12.92px", color: "#c23b22", whiteSpace: "pre", letterSpacing: 2.4 }}>CHAT</p>
        <a href="https://wa.me/917290002168" target="_blank" rel="noopener noreferrer" className="absolute transition-colors hover:text-[#d16a42]" style={{ left: 212, top: 38, width: 110, height: 21, fontFamily: "var(--font-instrument)", fontWeight: 700, fontSize: 17, lineHeight: "20.74px", color: "#2b2825", whiteSpace: "pre" }}>WhatsApp us</a>
        <span aria-hidden="true" className="absolute" style={{ left: 16, top: 81.25, width: 326, height: 1.5, backgroundImage: "repeating-linear-gradient(90deg, #b38f5c 0 2px, transparent 2px 6px)" }} />
        <p className="absolute" style={{ left: 69, top: 92, width: 221, height: 30, fontFamily: "var(--font-typewriter)", fontWeight: 700, fontSize: 10, lineHeight: "15px", color: "#4a433d", whiteSpace: "pre", letterSpacing: 1.4, textAlign: "center" }}>{"CREATIVE THINKS MEDIA\nSECTOR 142, NOIDA · SINCE 2008"}</p>
      </div>
      <div data-menu="prop" className="absolute" style={{ left: 200, top: 3000, width: 180, height: 34, transformOrigin: "0 0", transform: "matrix(0.97815, 0.20791, -0.20791, 0.97815, 0, 0)", backgroundImage: "url(/images/website/menu/prop-pencil.webp)", backgroundSize: "contain", backgroundPosition: "center", backgroundRepeat: "no-repeat" }} />
    </div>
  );
}
