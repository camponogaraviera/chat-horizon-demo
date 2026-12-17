 
/*
The service worker: keeps the app's files in this browser, so the app opens
and works without a connection (docs/offline.md). The build (Workbox's
injectManifest, vite.config.mjs) writes the list of its files below (FILES):
[{ url, revision, bytes, later }].

- The app's files (code, styles, fonts, pdf.js's character maps, the page
  itself) are saved when it installs, in a cache named after this version
  of the app ("chat-horizon-app:<version>"). An update saves the next
  version's files beside them, then waits: the page offers to reload into it
  (serviceWorker.js). The previous version's cache is deleted once the new
  one takes over. Nothing else is ever deleted here: not the models (their
  own caches and files), the chats or the documents (IndexedDB).
- The files marked `later` (the engines' runtimes, the OCR's) are saved the
  first time they're used, in "chat-horizon-runtimes", and kept while the
  app still has them.
- Opening a page asks the server first, as before, and falls back to the
  saved page when there's no answer (offline, or after NAVIGATION_WAIT_MS).
- The API (/api/...) and other sites (the models' downloads) are never
  touched or saved here.

In the demo (GitHub Pages can't send headers), it also adds the headers that
let a page use several threads (cross-origin isolation, docs/threads.md): the
page registers it with "?isolate".
*/

const FILES = [{"bytes":2653,"revision":"b0531ff68c639afee43e37c6b81a6ede","url":"/index.html"},{"bytes":235,"revision":null,"url":"/static/wllamaFiles-Xu3Jw5sq.js"},{"bytes":229,"revision":null,"url":"/static/wllamaFiles-BF0iiRsY.js"},{"bytes":17641894,"later":true,"revision":null,"url":"/static/wllama-DfQuGly7.wasm"},{"bytes":10838652,"later":true,"revision":null,"url":"/static/wllama-DBdA1zH0.wasm"},{"bytes":6822309,"revision":null,"url":"/static/web-llm-Dth2wg2e.js"},{"bytes":5250,"revision":null,"url":"/static/usa-rqaYMmXV.webp"},{"bytes":17672,"revision":null,"url":"/static/src-CXnV33o0.js"},{"bytes":96589,"revision":null,"url":"/static/qcms_bg-3PJi_GXR.wasm"},{"bytes":1251061,"revision":null,"url":"/static/pdf.worker-CNgHiS4j.js"},{"bytes":505088,"revision":null,"url":"/static/pdf-mwupc8YF.js"},{"bytes":53057,"later":true,"revision":null,"url":"/static/ort-wasm-simd-threaded.asyncify-DXIbolS2.mjs"},{"bytes":26861777,"later":true,"revision":null,"url":"/static/ort-wasm-simd-threaded.asyncify-CxOG5pUO.wasm"},{"bytes":24381,"later":true,"revision":null,"url":"/static/ort-wasm-simd-threaded-BQJNh0bu.mjs"},{"bytes":14264838,"later":true,"revision":null,"url":"/static/ort-wasm-simd-threaded-4byDm7i3.wasm"},{"bytes":220817,"revision":null,"url":"/static/openjpeg-HvMz5KIw.wasm"},{"bytes":612,"revision":null,"url":"/static/onnxRuntimeFiles-ClcnOXBG.js"},{"bytes":363,"revision":null,"url":"/static/ocr-C4xNvDqP.js"},{"bytes":337,"revision":null,"url":"/static/memoryWatch.worker-BL0zzcZT.js"},{"bytes":6434,"revision":null,"url":"/static/logo-DQoCksdH.webp"},{"bytes":24845396,"later":true,"revision":null,"url":"/static/litertlm_wasm_internal-Xqk7JNI0.wasm"},{"bytes":298887,"later":true,"revision":null,"url":"/static/litertlm_wasm_internal-ARoMqeQ_.js"},{"bytes":37789580,"later":true,"revision":null,"url":"/static/litertlm_wasm_compat_asyncify_internal-BYPO2Am2.wasm"},{"bytes":306735,"later":true,"revision":null,"url":"/static/litertlm_wasm_compat_asyncify_internal-9X7uSYk4.js"},{"bytes":447,"revision":null,"url":"/static/litertFiles-zflKXWfe.js"},{"bytes":453,"revision":null,"url":"/static/litertFiles-ByFYBdS1.js"},{"bytes":259439,"revision":null,"url":"/static/katex-MaeULYYw.js"},{"bytes":29802,"revision":null,"url":"/static/katex-LY21E9CE.css"},{"bytes":103671,"revision":null,"url":"/static/jbig2-BUnLb-NU.wasm"},{"bytes":617236,"revision":null,"url":"/static/inference.worker-CJg69cWl.js"},{"bytes":937462,"revision":null,"url":"/static/index-Co9fSdeF.js"},{"bytes":281066,"revision":null,"url":"/static/index-BuXGtO6p.css"},{"bytes":108051,"revision":null,"url":"/static/esm-KpQAoCEi.js"},{"bytes":107875,"revision":null,"url":"/static/esm-CFirDYM9.js"},{"bytes":1801,"revision":null,"url":"/static/engineFiles-BSPdsEYM.js"},{"bytes":43508,"revision":null,"url":"/static/document.worker-BAtrd2YN.js"},{"bytes":43455,"revision":null,"url":"/static/dist-C9r2dgYk.js"},{"bytes":43602,"revision":null,"url":"/static/dist-B4Ufn7Uz.js"},{"bytes":2484,"revision":null,"url":"/static/chatPrint.component-CcjqJJfG.js"},{"bytes":1727,"revision":null,"url":"/static/chatPrint-B0_VBkbN.css"},{"bytes":5270,"revision":null,"url":"/static/brazil-BetoP_8A.webp"},{"bytes":62,"revision":null,"url":"/static/WP-Symbol-p7ZRhfu_.js"},{"bytes":179,"revision":null,"url":"/static/WP-Symbol-C3zzKJnO.bcmap"},{"bytes":54,"revision":null,"url":"/static/V-CVefGzCl.js"},{"bytes":166,"revision":null,"url":"/static/V-BJkwLeFB.bcmap"},{"bytes":65,"revision":null,"url":"/static/UniKS-UTF8-V-CdVv2QuG.js"},{"bytes":169,"revision":null,"url":"/static/UniKS-UTF8-V-BIFFPWWm.bcmap"},{"bytes":27790,"revision":null,"url":"/static/UniKS-UTF8-H-CbpebD-y.bcmap"},{"bytes":65,"revision":null,"url":"/static/UniKS-UTF8-H-Bh1CIoAF.js"},{"bytes":66,"revision":null,"url":"/static/UniKS-UTF32-V-Dybrsw17.js"},{"bytes":168,"revision":null,"url":"/static/UniKS-UTF32-V-CnOTbPsn.bcmap"},{"bytes":26451,"revision":null,"url":"/static/UniKS-UTF32-H-olR_LtmR.bcmap"},{"bytes":66,"revision":null,"url":"/static/UniKS-UTF32-H-B-1uNHYq.js"},{"bytes":164,"revision":null,"url":"/static/UniKS-UTF16-V-EgvK-6IG.bcmap"},{"bytes":66,"revision":null,"url":"/static/UniKS-UTF16-V-BrugQr5R.js"},{"bytes":66,"revision":null,"url":"/static/UniKS-UTF16-H-C5zCmGY9.js"},{"bytes":26327,"revision":null,"url":"/static/UniKS-UTF16-H-B0dvB-Td.bcmap"},{"bytes":65,"revision":null,"url":"/static/UniKS-UCS2-V-hYCwWvkt.js"},{"bytes":178,"revision":null,"url":"/static/UniKS-UCS2-V-ahlksFWQ.bcmap"},{"bytes":25783,"revision":null,"url":"/static/UniKS-UCS2-H-YeUc7k1L.bcmap"},{"bytes":65,"revision":null,"url":"/static/UniKS-UCS2-H-CmoqxOGJ.js"},{"bytes":76,"revision":null,"url":"/static/UniJISX02132004-UTF32-V-D8hkHlah.js"},{"bytes":688,"revision":null,"url":"/static/UniJISX02132004-UTF32-V-BqqDIAe5.bcmap"},{"bytes":76,"revision":null,"url":"/static/UniJISX02132004-UTF32-H-DlewmDm9.js"},{"bytes":40608,"revision":null,"url":"/static/UniJISX02132004-UTF32-H-DAH-AgUq.bcmap"},{"bytes":684,"revision":null,"url":"/static/UniJISX0213-UTF32-V-Cz7JBDr9.bcmap"},{"bytes":72,"revision":null,"url":"/static/UniJISX0213-UTF32-V-B5DhmNWw.js"},{"bytes":40517,"revision":null,"url":"/static/UniJISX0213-UTF32-H-BavAhZjb.bcmap"},{"bytes":72,"revision":null,"url":"/static/UniJISX0213-UTF32-H-BXh0L220.js"},{"bytes":69,"revision":null,"url":"/static/UniJISPro-UTF8-V-KFE4Vu4K.js"},{"bytes":726,"revision":null,"url":"/static/UniJISPro-UTF8-V-Db5K6XXE.bcmap"},{"bytes":689,"revision":null,"url":"/static/UniJISPro-UCS2-V-BpvX7JBA.bcmap"},{"bytes":69,"revision":null,"url":"/static/UniJISPro-UCS2-V-BVsvUfrH.js"},{"bytes":72,"revision":null,"url":"/static/UniJISPro-UCS2-HW-V-a8YPsAyg.js"},{"bytes":705,"revision":null,"url":"/static/UniJISPro-UCS2-HW-V-DLNkNO1x.bcmap"},{"bytes":70,"revision":null,"url":"/static/UniJIS2004-UTF8-V-DpuhK4NY.js"},{"bytes":682,"revision":null,"url":"/static/UniJIS2004-UTF8-V-D8AJhywu.bcmap"},{"bytes":41779,"revision":null,"url":"/static/UniJIS2004-UTF8-H-BkOctZjn.bcmap"},{"bytes":70,"revision":null,"url":"/static/UniJIS2004-UTF8-H-0Y5bTouS.js"},{"bytes":71,"revision":null,"url":"/static/UniJIS2004-UTF32-V-XQWbxXsE.js"},{"bytes":681,"revision":null,"url":"/static/UniJIS2004-UTF32-V-CH3k_ouF.bcmap"},{"bytes":40630,"revision":null,"url":"/static/UniJIS2004-UTF32-H-CXrD-9YE.bcmap"},{"bytes":71,"revision":null,"url":"/static/UniJIS2004-UTF32-H-B8Lt0263.js"},{"bytes":71,"revision":null,"url":"/static/UniJIS2004-UTF16-V-Bp1ka-Ws.js"},{"bytes":647,"revision":null,"url":"/static/UniJIS2004-UTF16-V-BSHgoaRy.bcmap"},{"bytes":39534,"revision":null,"url":"/static/UniJIS2004-UTF16-H-KXixH-HI.bcmap"},{"bytes":71,"revision":null,"url":"/static/UniJIS2004-UTF16-H-BSZ5S6ow.js"},{"bytes":66,"revision":null,"url":"/static/UniJIS-UTF8-V-o9t3DXsc.js"},{"bytes":678,"revision":null,"url":"/static/UniJIS-UTF8-V-BGWFHinB.bcmap"},{"bytes":66,"revision":null,"url":"/static/UniJIS-UTF8-H-DBVPeP8L.js"},{"bytes":41695,"revision":null,"url":"/static/UniJIS-UTF8-H-CGusholx.bcmap"},{"bytes":67,"revision":null,"url":"/static/UniJIS-UTF32-V-DnNULdIS.js"},{"bytes":677,"revision":null,"url":"/static/UniJIS-UTF32-V-0rh54ED3.bcmap"},{"bytes":67,"revision":null,"url":"/static/UniJIS-UTF32-H-Bn-4oCvd.js"},{"bytes":40539,"revision":null,"url":"/static/UniJIS-UTF32-H-BIQPWkjv.bcmap"},{"bytes":67,"revision":null,"url":"/static/UniJIS-UTF16-V-DnRcQjkO.js"},{"bytes":643,"revision":null,"url":"/static/UniJIS-UTF16-V-DfK_Aqy1.bcmap"},{"bytes":67,"revision":null,"url":"/static/UniJIS-UTF16-H-YGRf1yge.js"},{"bytes":39443,"revision":null,"url":"/static/UniJIS-UTF16-H-BlDDPdCK.bcmap"},{"bytes":66,"revision":null,"url":"/static/UniJIS-UCS2-V-DTcr0au0.js"},{"bytes":664,"revision":null,"url":"/static/UniJIS-UCS2-V-Cr3xs5m4.bcmap"},{"bytes":69,"revision":null,"url":"/static/UniJIS-UCS2-HW-V-C0L2RxzY.js"},{"bytes":680,"revision":null,"url":"/static/UniJIS-UCS2-HW-V-BZyQaeYZ.bcmap"},{"bytes":119,"revision":null,"url":"/static/UniJIS-UCS2-HW-H-BfJ3t__Z.bcmap"},{"bytes":69,"revision":null,"url":"/static/UniJIS-UCS2-HW-H-BOspvJtq.js"},{"bytes":66,"revision":null,"url":"/static/UniJIS-UCS2-H-B84fjffS.js"},{"bytes":25439,"revision":null,"url":"/static/UniJIS-UCS2-H-2DbZ0MaQ.bcmap"},{"bytes":181,"revision":null,"url":"/static/UniGB-UTF8-V-C8SGUjFI.bcmap"},{"bytes":65,"revision":null,"url":"/static/UniGB-UTF8-V-BCxrtGp0.js"},{"bytes":46837,"revision":null,"url":"/static/UniGB-UTF8-H-EROft1ro.bcmap"},{"bytes":65,"revision":null,"url":"/static/UniGB-UTF8-H-CWufbPSa.js"},{"bytes":182,"revision":null,"url":"/static/UniGB-UTF32-V-BFm4myiz.bcmap"},{"bytes":66,"revision":null,"url":"/static/UniGB-UTF32-V-B9nu__zP.js"},{"bytes":66,"revision":null,"url":"/static/UniGB-UTF32-H-CAjDGrIS.js"},{"bytes":45738,"revision":null,"url":"/static/UniGB-UTF32-H-Behfouj5.bcmap"},{"bytes":178,"revision":null,"url":"/static/UniGB-UTF16-V-E1RoE6KW.bcmap"},{"bytes":66,"revision":null,"url":"/static/UniGB-UTF16-V-CsCqfFMK.js"},{"bytes":44086,"revision":null,"url":"/static/UniGB-UTF16-H-DKjbEwc0.bcmap"},{"bytes":66,"revision":null,"url":"/static/UniGB-UTF16-H-BBlmSin8.js"},{"bytes":65,"revision":null,"url":"/static/UniGB-UCS2-V-D7Ge3mJV.js"},{"bytes":193,"revision":null,"url":"/static/UniGB-UCS2-V-COOBrDBb.bcmap"},{"bytes":43366,"revision":null,"url":"/static/UniGB-UCS2-H-D7xzRvZN.bcmap"},{"bytes":65,"revision":null,"url":"/static/UniGB-UCS2-H-BlAJXJHu.js"},{"bytes":157,"revision":null,"url":"/static/UniCNS-UTF8-V-BD4cmnNX.bcmap"},{"bytes":66,"revision":null,"url":"/static/UniCNS-UTF8-V-02Qi4USp.js"},{"bytes":66,"revision":null,"url":"/static/UniCNS-UTF8-H-H4S3KR7C.js"},{"bytes":53629,"revision":null,"url":"/static/UniCNS-UTF8-H-BbLcFh6Q.bcmap"},{"bytes":160,"revision":null,"url":"/static/UniCNS-UTF32-V-DpuHKqNE.bcmap"},{"bytes":67,"revision":null,"url":"/static/UniCNS-UTF32-V-3ILT9cxf.js"},{"bytes":52679,"revision":null,"url":"/static/UniCNS-UTF32-H-IE_GrH2i.bcmap"},{"bytes":67,"revision":null,"url":"/static/UniCNS-UTF32-H-ChKiYzLF.js"},{"bytes":156,"revision":null,"url":"/static/UniCNS-UTF16-V-DoPO_42D.bcmap"},{"bytes":67,"revision":null,"url":"/static/UniCNS-UTF16-V-C_q4RCrJ.js"},{"bytes":50419,"revision":null,"url":"/static/UniCNS-UTF16-H-Bw0JKgCq.bcmap"},{"bytes":67,"revision":null,"url":"/static/UniCNS-UTF16-H-BXBhngq4.js"},{"bytes":66,"revision":null,"url":"/static/UniCNS-UCS2-V-DqrPal2K.js"},{"bytes":156,"revision":null,"url":"/static/UniCNS-UCS2-V-CbsnO1ia.bcmap"},{"bytes":48280,"revision":null,"url":"/static/UniCNS-UCS2-H-DWzv8UhH.bcmap"},{"bytes":66,"revision":null,"url":"/static/UniCNS-UCS2-H-CUsAdwPq.js"},{"bytes":58,"revision":null,"url":"/static/Roman-COo3XI3O.js"},{"bytes":96,"revision":null,"url":"/static/Roman-CGyUGrKi.bcmap"},{"bytes":170,"revision":null,"url":"/static/RKSJ-V-CVQ5ujKs.bcmap"},{"bytes":59,"revision":null,"url":"/static/RKSJ-V-BdNse1i7.js"},{"bytes":59,"revision":null,"url":"/static/RKSJ-H-zpiyDxKC.js"},{"bytes":534,"revision":null,"url":"/static/RKSJ-H-CotmKIAY.bcmap"},{"bytes":252,"revision":null,"url":"/static/NWP-V-DvbaGBQ0.bcmap"},{"bytes":58,"revision":null,"url":"/static/NWP-V-CiSYrqUq.js"},{"bytes":2765,"revision":null,"url":"/static/NWP-H-BSh0nlh5.bcmap"},{"bytes":58,"revision":null,"url":"/static/NWP-H-3xMt_-vd.js"},{"bytes":100,"revision":null,"url":"/static/Katakana-DueN_6wN.bcmap"},{"bytes":61,"revision":null,"url":"/static/Katakana-CEgfam15.js"},{"bytes":13568,"revision":null,"url":"/static/KaTeX_Typewriter-Regular-CO6r4hn1.woff2"},{"bytes":4928,"revision":null,"url":"/static/KaTeX_Size4-Regular-Dl5lxZxV.woff2"},{"bytes":5208,"revision":null,"url":"/static/KaTeX_Size2-Regular-Dy4dx90m.woff2"},{"bytes":5468,"revision":null,"url":"/static/KaTeX_Size1-Regular-mCD8mA8B.woff2"},{"bytes":9644,"revision":null,"url":"/static/KaTeX_Script-Regular-D3wIWfF6.woff2"},{"bytes":10344,"revision":null,"url":"/static/KaTeX_SansSerif-Regular-DDBCnlJ7.woff2"},{"bytes":12028,"revision":null,"url":"/static/KaTeX_SansSerif-Italic-C3H0VqGB.woff2"},{"bytes":12216,"revision":null,"url":"/static/KaTeX_SansSerif-Bold-D1sUS0GD.woff2"},{"bytes":16440,"revision":null,"url":"/static/KaTeX_Math-Italic-t53AETM-.woff2"},{"bytes":16400,"revision":null,"url":"/static/KaTeX_Math-BoldItalic-CZnvNsCZ.woff2"},{"bytes":26272,"revision":null,"url":"/static/KaTeX_Main-Regular-B22Nviop.woff2"},{"bytes":16988,"revision":null,"url":"/static/KaTeX_Main-Italic-NWA7e6Wa.woff2"},{"bytes":16780,"revision":null,"url":"/static/KaTeX_Main-BoldItalic-DxDJ3AOS.woff2"},{"bytes":25324,"revision":null,"url":"/static/KaTeX_Main-Bold-Cx986IdX.woff2"},{"bytes":11316,"revision":null,"url":"/static/KaTeX_Fraktur-Regular-CTYiF6lA.woff2"},{"bytes":11348,"revision":null,"url":"/static/KaTeX_Fraktur-Bold-CL6g_b3V.woff2"},{"bytes":6908,"revision":null,"url":"/static/KaTeX_Caligraphic-Regular-Di6jR-x-.woff2"},{"bytes":6912,"revision":null,"url":"/static/KaTeX_Caligraphic-Bold-Dq_IR9rO.woff2"},{"bytes":28076,"revision":null,"url":"/static/KaTeX_AMS-Regular-BQhdFMY1.woff2"},{"bytes":64,"revision":null,"url":"/static/KSCpc-EUC-V-BnVleMZP.js"},{"bytes":166,"revision":null,"url":"/static/KSCpc-EUC-V-Bd6pD5ID.bcmap"},{"bytes":64,"revision":null,"url":"/static/KSCpc-EUC-H-m4rYbwmH.js"},{"bytes":2024,"revision":null,"url":"/static/KSCpc-EUC-H-BxNLD7US.bcmap"},{"bytes":166,"revision":null,"url":"/static/KSCms-UHC-V-DaEePsjg.bcmap"},{"bytes":64,"revision":null,"url":"/static/KSCms-UHC-V-DCNOvCRF.js"},{"bytes":67,"revision":null,"url":"/static/KSCms-UHC-HW-V-yCcT2gFs.js"},{"bytes":169,"revision":null,"url":"/static/KSCms-UHC-HW-V-DKemUgQi.bcmap"},{"bytes":2789,"revision":null,"url":"/static/KSCms-UHC-HW-H-lQjjyo98.bcmap"},{"bytes":67,"revision":null,"url":"/static/KSCms-UHC-HW-H-BAgBTB4W.js"},{"bytes":2787,"revision":null,"url":"/static/KSCms-UHC-H-i6eA63f9.bcmap"},{"bytes":64,"revision":null,"url":"/static/KSCms-UHC-H-I3nDu7O6.js"},{"bytes":160,"revision":null,"url":"/static/KSC-V-CDXb0xyy.bcmap"},{"bytes":58,"revision":null,"url":"/static/KSC-V-8WyVfVVU.js"},{"bytes":64,"revision":null,"url":"/static/KSC-Johab-V-DVV4ufLl.js"},{"bytes":166,"revision":null,"url":"/static/KSC-Johab-V-CWzqnmVV.bcmap"},{"bytes":64,"revision":null,"url":"/static/KSC-Johab-H-D1B4_MHM.js"},{"bytes":16791,"revision":null,"url":"/static/KSC-Johab-H-CGtV3MPT.bcmap"},{"bytes":58,"revision":null,"url":"/static/KSC-H-CyL-PxKE.js"},{"bytes":1831,"revision":null,"url":"/static/KSC-H-CUtFgdXl.bcmap"},{"bytes":62,"revision":null,"url":"/static/KSC-EUC-V-DT-X9Hx5.js"},{"bytes":164,"revision":null,"url":"/static/KSC-EUC-V-C8-Y2jkl.bcmap"},{"bytes":62,"revision":null,"url":"/static/KSC-EUC-H-D0KheVVy.js"},{"bytes":1848,"revision":null,"url":"/static/KSC-EUC-H-CYoqfsaA.bcmap"},{"bytes":124,"revision":null,"url":"/static/Hiragana-Dy6yEHKG.bcmap"},{"bytes":61,"revision":null,"url":"/static/Hiragana-Cbz6fN4Y.js"},{"bytes":132,"revision":null,"url":"/static/Hankaku-SMDjWZXJ.bcmap"},{"bytes":60,"revision":null,"url":"/static/Hankaku-Cs0TwSky.js"},{"bytes":63,"revision":null,"url":"/static/HKscs-B5-V-XEqozh4F.js"},{"bytes":159,"revision":null,"url":"/static/HKscs-B5-V-CrljkNDo.bcmap"},{"bytes":4437,"revision":null,"url":"/static/HKscs-B5-H-CXbBbq6g.bcmap"},{"bytes":63,"revision":null,"url":"/static/HKscs-B5-H-CPML7kah.js"},{"bytes":64,"revision":null,"url":"/static/HKm471-B5-V-DWH9qNAW.js"},{"bytes":149,"revision":null,"url":"/static/HKm471-B5-V-B7Ks-vkf.bcmap"},{"bytes":64,"revision":null,"url":"/static/HKm471-B5-H-C8ZKN3Jz.js"},{"bytes":2171,"revision":null,"url":"/static/HKm471-B5-H-B_3IWC_G.bcmap"},{"bytes":149,"revision":null,"url":"/static/HKm314-B5-V-BrK5Z_J-.bcmap"},{"bytes":64,"revision":null,"url":"/static/HKm314-B5-V-B8HKI10U.js"},{"bytes":1772,"revision":null,"url":"/static/HKm314-B5-H-CUeI2x46.bcmap"},{"bytes":64,"revision":null,"url":"/static/HKm314-B5-H-CRzUkzCG.js"},{"bytes":64,"revision":null,"url":"/static/HKgccs-B5-V-VGOGo-yM.js"},{"bytes":149,"revision":null,"url":"/static/HKgccs-B5-V-Bb0FD7uo.bcmap"},{"bytes":2292,"revision":null,"url":"/static/HKgccs-B5-H-BSg_4Hb2.bcmap"},{"bytes":64,"revision":null,"url":"/static/HKgccs-B5-H-BN138e86.js"},{"bytes":63,"revision":null,"url":"/static/HKdlb-B5-V-CnnZyuOw.js"},{"bytes":148,"revision":null,"url":"/static/HKdlb-B5-V-CDfiFKye.bcmap"},{"bytes":63,"revision":null,"url":"/static/HKdlb-B5-H-BnCIyk_B.js"},{"bytes":2414,"revision":null,"url":"/static/HKdlb-B5-H-Bf7o2mkD.bcmap"},{"bytes":148,"revision":null,"url":"/static/HKdla-B5-V-CHovDFKh.bcmap"},{"bytes":63,"revision":null,"url":"/static/HKdla-B5-V-BKAv_i0t.js"},{"bytes":63,"revision":null,"url":"/static/HKdla-B5-H-CoZCsuYf.js"},{"bytes":2654,"revision":null,"url":"/static/HKdla-B5-H-Bg4tZIUs.bcmap"},{"bytes":54,"revision":null,"url":"/static/H-BmbJfvT-.js"},{"bytes":553,"revision":null,"url":"/static/H-BJYV6_el.bcmap"},{"bytes":63,"revision":null,"url":"/static/GBpc-EUC-V-BtZ23zka.js"},{"bytes":181,"revision":null,"url":"/static/GBpc-EUC-V-BNBtOgzw.bcmap"},{"bytes":63,"revision":null,"url":"/static/GBpc-EUC-H-DuwH-8UK.js"},{"bytes":557,"revision":null,"url":"/static/GBpc-EUC-H-4mXfmDQd.bcmap"},{"bytes":182,"revision":null,"url":"/static/GBTpc-EUC-V-D_dpKF5g.bcmap"},{"bytes":64,"revision":null,"url":"/static/GBTpc-EUC-V-CdBLx88T.js"},{"bytes":7298,"revision":null,"url":"/static/GBTpc-EUC-H-DnIh5WJ3.bcmap"},{"bytes":64,"revision":null,"url":"/static/GBTpc-EUC-H-BXI-9L3C.js"},{"bytes":58,"revision":null,"url":"/static/GBT-V-UC76mvYJ.js"},{"bytes":176,"revision":null,"url":"/static/GBT-V-DVsZ47Yj.bcmap"},{"bytes":7269,"revision":null,"url":"/static/GBT-H-DL9h-WkS.bcmap"},{"bytes":58,"revision":null,"url":"/static/GBT-H-3L-XhUQ-.js"},{"bytes":62,"revision":null,"url":"/static/GBT-EUC-V-nbzbLFpq.js"},{"bytes":180,"revision":null,"url":"/static/GBT-EUC-V-CCaONgYB.bcmap"},{"bytes":62,"revision":null,"url":"/static/GBT-EUC-H-DqS_gUI-.js"},{"bytes":7290,"revision":null,"url":"/static/GBT-EUC-H-BTsQIL1M.bcmap"},{"bytes":181,"revision":null,"url":"/static/GBKp-EUC-V-FKuJrjD8.bcmap"},{"bytes":63,"revision":null,"url":"/static/GBKp-EUC-V-DZrO7BWz.js"},{"bytes":14686,"revision":null,"url":"/static/GBKp-EUC-H-CElrnV5g.bcmap"},{"bytes":63,"revision":null,"url":"/static/GBKp-EUC-H-BOq_ddRl.js"},{"bytes":219,"revision":null,"url":"/static/GBK2K-V-VEqjiYVJ.bcmap"},{"bytes":60,"revision":null,"url":"/static/GBK2K-V-EWYFdh74.js"},{"bytes":19662,"revision":null,"url":"/static/GBK2K-H-Cv55KPk8.bcmap"},{"bytes":60,"revision":null,"url":"/static/GBK2K-H-CcOgLOC8.js"},{"bytes":180,"revision":null,"url":"/static/GBK-EUC-V-bmo5E_xa.bcmap"},{"bytes":62,"revision":null,"url":"/static/GBK-EUC-V-DE43im1h.js"},{"bytes":62,"revision":null,"url":"/static/GBK-EUC-H-WdLJ0tFw.js"},{"bytes":14692,"revision":null,"url":"/static/GBK-EUC-H-CAORqCkf.bcmap"},{"bytes":175,"revision":null,"url":"/static/GB-V-DQcXdwec.bcmap"},{"bytes":57,"revision":null,"url":"/static/GB-V-AwZhOVm1.js"},{"bytes":528,"revision":null,"url":"/static/GB-H-CjAQlF1j.bcmap"},{"bytes":57,"revision":null,"url":"/static/GB-H-CUoe0JyR.js"},{"bytes":179,"revision":null,"url":"/static/GB-EUC-V-DUJE8ZfE.bcmap"},{"bytes":61,"revision":null,"url":"/static/GB-EUC-V-CrA9okWh.js"},{"bytes":549,"revision":null,"url":"/static/GB-EUC-H-OgfW-rVY.bcmap"},{"bytes":61,"revision":null,"url":"/static/GB-EUC-H-DJ4CDuG9.js"},{"bytes":58,"revision":null,"url":"/static/Ext-V-nkP5G714.js"},{"bytes":215,"revision":null,"url":"/static/Ext-V-ByyLJMVu.bcmap"},{"bytes":218,"revision":null,"url":"/static/Ext-RKSJ-V-gySMsgy2.bcmap"},{"bytes":63,"revision":null,"url":"/static/Ext-RKSJ-V-BecEeNsc.js"},{"bytes":2542,"revision":null,"url":"/static/Ext-RKSJ-H-DGTwwnmY.bcmap"},{"bytes":63,"revision":null,"url":"/static/Ext-RKSJ-H-BUyvfAlP.js"},{"bytes":58,"revision":null,"url":"/static/Ext-H-Dh6Iv1OI.js"},{"bytes":2536,"revision":null,"url":"/static/Ext-H-BSOXjlXj.bcmap"},{"bytes":58,"revision":null,"url":"/static/EUC-V-qK2bulJV.js"},{"bytes":170,"revision":null,"url":"/static/EUC-V-BQ9CW2K_.bcmap"},{"bytes":58,"revision":null,"url":"/static/EUC-H-ZF1k_6R1.js"},{"bytes":578,"revision":null,"url":"/static/EUC-H-D0J4HUB1.bcmap"},{"bytes":172,"revision":null,"url":"/static/ETenms-B5-V-DsL3AkeM.bcmap"},{"bytes":64,"revision":null,"url":"/static/ETenms-B5-V-CsZmRMCf.js"},{"bytes":101,"revision":null,"url":"/static/ETenms-B5-H-DbS1LlRr.bcmap"},{"bytes":64,"revision":null,"url":"/static/ETenms-B5-H-BDif995L.js"},{"bytes":158,"revision":null,"url":"/static/ETen-B5-V-CyIout1L.bcmap"},{"bytes":62,"revision":null,"url":"/static/ETen-B5-V-CeVGB4HJ.js"},{"bytes":62,"revision":null,"url":"/static/ETen-B5-H-DOSB6dQ5.js"},{"bytes":1125,"revision":null,"url":"/static/ETen-B5-H-BUa4x82H.bcmap"},{"bytes":158,"revision":null,"url":"/static/ETHK-B5-V-DmzBBgI2.bcmap"},{"bytes":62,"revision":null,"url":"/static/ETHK-B5-V-BbMWKe1z.js"},{"bytes":62,"revision":null,"url":"/static/ETHK-B5-H-BRdMryRX.js"},{"bytes":4426,"revision":null,"url":"/static/ETHK-B5-H-1MLb5v9x.bcmap"},{"bytes":93,"revision":null,"url":"/static/CNS2-V-DgHqi_gL.bcmap"},{"bytes":59,"revision":null,"url":"/static/CNS2-V-D_jWru8i.js"},{"bytes":504,"revision":null,"url":"/static/CNS2-H-COHfjmw4.bcmap"},{"bytes":59,"revision":null,"url":"/static/CNS2-H-BXKas2t6.js"},{"bytes":59,"revision":null,"url":"/static/CNS1-V-CmxUgVWD.js"},{"bytes":143,"revision":null,"url":"/static/CNS1-V-BUvSsmpl.bcmap"},{"bytes":706,"revision":null,"url":"/static/CNS1-H-DAbVz1sI.bcmap"},{"bytes":59,"revision":null,"url":"/static/CNS1-H-C-EvrxS3.js"},{"bytes":62,"revision":null,"url":"/static/CNS-EUC-V-Q9zLhy_x.js"},{"bytes":1920,"revision":null,"url":"/static/CNS-EUC-V-DYWNmJNX.bcmap"},{"bytes":62,"revision":null,"url":"/static/CNS-EUC-H-vUvLaQDU.js"},{"bytes":1780,"revision":null,"url":"/static/CNS-EUC-H-C1HifF4e.bcmap"},{"bytes":59,"revision":null,"url":"/static/B5pc-V-DOOXbqc7.js"},{"bytes":144,"revision":null,"url":"/static/B5pc-V-1X0fY8mT.bcmap"},{"bytes":59,"revision":null,"url":"/static/B5pc-H-COMC8i7F.js"},{"bytes":1099,"revision":null,"url":"/static/B5pc-H-BLVOWhvh.bcmap"},{"bytes":57,"revision":null,"url":"/static/B5-V-Cnsec8oc.js"},{"bytes":142,"revision":null,"url":"/static/B5-V-3ShXAXP7.bcmap"},{"bytes":1086,"revision":null,"url":"/static/B5-H-Cw4_8on0.bcmap"},{"bytes":57,"revision":null,"url":"/static/B5-H-BqUz2bJg.js"},{"bytes":70,"revision":null,"url":"/static/Adobe-Korea1-UCS2-CmKBQH7G.js"},{"bytes":23293,"revision":null,"url":"/static/Adobe-Korea1-UCS2-BEQZuOdo.bcmap"},{"bytes":391,"revision":null,"url":"/static/Adobe-Korea1-2-LZ89XEQ6.bcmap"},{"bytes":67,"revision":null,"url":"/static/Adobe-Korea1-2-D5NuVjyS.js"},{"bytes":386,"revision":null,"url":"/static/Adobe-Korea1-1-DFSgDZ4w.bcmap"},{"bytes":67,"revision":null,"url":"/static/Adobe-Korea1-1-BwKjdL-j.js"},{"bytes":67,"revision":null,"url":"/static/Adobe-Korea1-0-CGkAQjSA.js"},{"bytes":241,"revision":null,"url":"/static/Adobe-Korea1-0-A0Ew6GJu.bcmap"},{"bytes":40951,"revision":null,"url":"/static/Adobe-Japan1-UCS2-BL-4M2vS.bcmap"},{"bytes":70,"revision":null,"url":"/static/Adobe-Japan1-UCS2-5z-oWEeU.js"},{"bytes":67,"revision":null,"url":"/static/Adobe-Japan1-6-BpRFA6ls.js"},{"bytes":485,"revision":null,"url":"/static/Adobe-Japan1-6-8p9YIft8.bcmap"},{"bytes":430,"revision":null,"url":"/static/Adobe-Japan1-5-CyFviWdc.bcmap"},{"bytes":67,"revision":null,"url":"/static/Adobe-Japan1-5-CmbrwSWl.js"},{"bytes":67,"revision":null,"url":"/static/Adobe-Japan1-4-Dq4ofxZ3.js"},{"bytes":337,"revision":null,"url":"/static/Adobe-Japan1-4-CPqEnWe7.bcmap"},{"bytes":67,"revision":null,"url":"/static/Adobe-Japan1-3-DfFO9_yo.js"},{"bytes":242,"revision":null,"url":"/static/Adobe-Japan1-3-DU7EG9_k.bcmap"},{"bytes":67,"revision":null,"url":"/static/Adobe-Japan1-2-k_CXLX7O.js"},{"bytes":233,"revision":null,"url":"/static/Adobe-Japan1-2-WYxwCoVU.bcmap"},{"bytes":226,"revision":null,"url":"/static/Adobe-Japan1-1-DymoVrld.bcmap"},{"bytes":67,"revision":null,"url":"/static/Adobe-Japan1-1-CcgMh01_.js"},{"bytes":67,"revision":null,"url":"/static/Adobe-Japan1-0-CI1Ar_Qs.js"},{"bytes":225,"revision":null,"url":"/static/Adobe-Japan1-0-7ueYY-cc.bcmap"},{"bytes":67,"revision":null,"url":"/static/Adobe-GB1-UCS2-BmmkQZuX.js"},{"bytes":33974,"revision":null,"url":"/static/Adobe-GB1-UCS2-BA083yIo.bcmap"},{"bytes":64,"revision":null,"url":"/static/Adobe-GB1-5-BzigzbCE.js"},{"bytes":625,"revision":null,"url":"/static/Adobe-GB1-5-B89PBerI.bcmap"},{"bytes":601,"revision":null,"url":"/static/Adobe-GB1-4-CYF1KDey.bcmap"},{"bytes":64,"revision":null,"url":"/static/Adobe-GB1-4-1VZV6YR_.js"},{"bytes":64,"revision":null,"url":"/static/Adobe-GB1-3-CrSsl8Dc.js"},{"bytes":470,"revision":null,"url":"/static/Adobe-GB1-3-BWe_tZZF.bcmap"},{"bytes":64,"revision":null,"url":"/static/Adobe-GB1-2-BjQh1KlO.js"},{"bytes":465,"revision":null,"url":"/static/Adobe-GB1-2-BT5g0uLo.bcmap"},{"bytes":250,"revision":null,"url":"/static/Adobe-GB1-1-C_oGAEc2.bcmap"},{"bytes":64,"revision":null,"url":"/static/Adobe-GB1-1-BPTGimJD.js"},{"bytes":217,"revision":null,"url":"/static/Adobe-GB1-0-DCLN2jmY.bcmap"},{"bytes":64,"revision":null,"url":"/static/Adobe-GB1-0-CTdUUZx3.js"},{"bytes":41193,"revision":null,"url":"/static/Adobe-CNS1-UCS2-fO900upv.bcmap"},{"bytes":68,"revision":null,"url":"/static/Adobe-CNS1-UCS2-ClnTMlEk.js"},{"bytes":406,"revision":null,"url":"/static/Adobe-CNS1-6-DfjBny4_.bcmap"},{"bytes":65,"revision":null,"url":"/static/Adobe-CNS1-6-Co82CQ_F.js"},{"bytes":406,"revision":null,"url":"/static/Adobe-CNS1-5-BWUfkzOP.bcmap"},{"bytes":65,"revision":null,"url":"/static/Adobe-CNS1-5-B6Pxhpgx.js"},{"bytes":405,"revision":null,"url":"/static/Adobe-CNS1-4-uApBOf1n.bcmap"},{"bytes":65,"revision":null,"url":"/static/Adobe-CNS1-4-CT-wHMlY.js"},{"bytes":65,"revision":null,"url":"/static/Adobe-CNS1-3-DMinXF9H.js"},{"bytes":401,"revision":null,"url":"/static/Adobe-CNS1-3-BNxX-hNa.bcmap"},{"bytes":376,"revision":null,"url":"/static/Adobe-CNS1-2-D3SWzMKj.bcmap"},{"bytes":65,"revision":null,"url":"/static/Adobe-CNS1-2-BIgW7uKI.js"},{"bytes":65,"revision":null,"url":"/static/Adobe-CNS1-1-DrxzP1Re.js"},{"bytes":371,"revision":null,"url":"/static/Adobe-CNS1-1-Cs9TI-Yv.bcmap"},{"bytes":65,"revision":null,"url":"/static/Adobe-CNS1-0-DWpThZwQ.js"},{"bytes":317,"revision":null,"url":"/static/Adobe-CNS1-0-CfVBOElR.bcmap"},{"bytes":58,"revision":null,"url":"/static/Add-V-DKdZ3QSJ.js"},{"bytes":282,"revision":null,"url":"/static/Add-V-CzFvKnCs.bcmap"},{"bytes":63,"revision":null,"url":"/static/Add-RKSJ-V-DO9rgy_Z.js"},{"bytes":287,"revision":null,"url":"/static/Add-RKSJ-V-C7YDsPzV.bcmap"},{"bytes":2413,"revision":null,"url":"/static/Add-RKSJ-H-BpPRzomz.bcmap"},{"bytes":63,"revision":null,"url":"/static/Add-RKSJ-H-BYEypnVn.js"},{"bytes":58,"revision":null,"url":"/static/Add-H-CoKzJRr7.js"},{"bytes":2419,"revision":null,"url":"/static/Add-H-1H-FQZVX.bcmap"},{"bytes":260,"revision":null,"url":"/static/90pv-RKSJ-V-BuoQaCHG.bcmap"},{"bytes":64,"revision":null,"url":"/static/90pv-RKSJ-V-B3EkixpG.js"},{"bytes":982,"revision":null,"url":"/static/90pv-RKSJ-H-DOcWKG7K.bcmap"},{"bytes":64,"revision":null,"url":"/static/90pv-RKSJ-H-BS4l8kXj.js"},{"bytes":65,"revision":null,"url":"/static/90msp-RKSJ-V-C6HClznT.js"},{"bytes":291,"revision":null,"url":"/static/90msp-RKSJ-V-BWep_0YK.bcmap"},{"bytes":715,"revision":null,"url":"/static/90msp-RKSJ-H-GTsoumJQ.bcmap"},{"bytes":65,"revision":null,"url":"/static/90msp-RKSJ-H-DmFIL0FK.js"},{"bytes":64,"revision":null,"url":"/static/90ms-RKSJ-V-Dvx2TjAr.js"},{"bytes":290,"revision":null,"url":"/static/90ms-RKSJ-V-BbstlayK.bcmap"},{"bytes":64,"revision":null,"url":"/static/90ms-RKSJ-H-Bi-4hFsd.js"},{"bytes":721,"revision":null,"url":"/static/90ms-RKSJ-H-Bhsfh4Ys.bcmap"},{"bytes":905,"revision":null,"url":"/static/83pv-RKSJ-H-DNQtuaxs.bcmap"},{"bytes":64,"revision":null,"url":"/static/83pv-RKSJ-H-BcYIIX3q.js"},{"bytes":64,"revision":null,"url":"/static/78ms-RKSJ-V-FEPVdq5G.js"},{"bytes":290,"revision":null,"url":"/static/78ms-RKSJ-V-4hl06FMz.bcmap"},{"bytes":64,"revision":null,"url":"/static/78ms-RKSJ-H-DjpeUVpr.js"},{"bytes":2651,"revision":null,"url":"/static/78ms-RKSJ-H-BuwLY695.bcmap"},{"bytes":169,"revision":null,"url":"/static/78-V-CJGcNX1t.bcmap"},{"bytes":57,"revision":null,"url":"/static/78-V-BHqJ5naj.js"},{"bytes":62,"revision":null,"url":"/static/78-RKSJ-V-zz8aAEPh.js"},{"bytes":173,"revision":null,"url":"/static/78-RKSJ-V-CyaguwXf.bcmap"},{"bytes":62,"revision":null,"url":"/static/78-RKSJ-H-CTukN4rs.js"},{"bytes":2398,"revision":null,"url":"/static/78-RKSJ-H-34XPL1-s.bcmap"},{"bytes":2379,"revision":null,"url":"/static/78-H-CSvm1opZ.bcmap"},{"bytes":57,"revision":null,"url":"/static/78-H-BZpwe5tM.js"},{"bytes":173,"revision":null,"url":"/static/78-EUC-V-ChJxef36.bcmap"},{"bytes":61,"revision":null,"url":"/static/78-EUC-V-CCTMC1RS.js"},{"bytes":2404,"revision":null,"url":"/static/78-EUC-H-Uf9aYsyl.bcmap"},{"bytes":61,"revision":null,"url":"/static/78-EUC-H-DTyenpW_.js"},{"bytes":111307,"later":true,"revision":"b1ab464237e687b323da236fff45ba05","url":"/static/ocr/7.0.0-7.0.0-1.0.0/worker.min.js"},{"bytes":3899472,"later":true,"revision":"2bd630487581a49b7d7cce1bfe42314c","url":"/static/ocr/7.0.0-7.0.0-1.0.0/tesseract-core-simd-lstm.wasm.js"},{"bytes":3905767,"later":true,"revision":"f267f4efd6219843707c73b3a9a70604","url":"/static/ocr/7.0.0-7.0.0-1.0.0/tesseract-core-relaxedsimd-lstm.wasm.js"},{"bytes":3896484,"later":true,"revision":"a3c227d2e04b7be5d1ef50d75f3a5ee3","url":"/static/ocr/7.0.0-7.0.0-1.0.0/tesseract-core-lstm.wasm.js"},{"bytes":2100190,"later":true,"revision":"6f36b6eadf6a711f6376cd75df8f25c1","url":"/static/ocr/7.0.0-7.0.0-1.0.0/spa.traineddata.gz"},{"bytes":1392239,"later":true,"revision":"fe2b28a91ab0db0c00635d13c45b19ad","url":"/static/ocr/7.0.0-7.0.0-1.0.0/por.traineddata.gz"},{"bytes":707406,"later":true,"revision":"bfd46881e8be8e8f3380a807c296e63b","url":"/static/ocr/7.0.0-7.0.0-1.0.0/fra.traineddata.gz"},{"bytes":2952873,"later":true,"revision":"fc3fd803ea042eed89dbb5f96dad14f7","url":"/static/ocr/7.0.0-7.0.0-1.0.0/eng.traineddata.gz"},{"bytes":1656239,"later":true,"revision":"5aaa244148b37da2b93d0e3c4ae3e042","url":"/static/ocr/7.0.0-7.0.0-1.0.0/chi_tra.traineddata.gz"}];

const SCOPE = new URL("./", self.location.href);
const API = new URL("api/", SCOPE).pathname;
const ISOLATE = new URL(self.location.href).searchParams.has("isolate");

const APP_PREFIX = "chat-horizon-app:";
const RUNTIMES = "chat-horizon-runtimes";

// The files of the public folder, which aren't part of the build's list (the
// install saves them again with each version):
const PUBLIC_FILES = [
  "manifest.json",
  "favicon.webp",
  "icon-192.webp",
  "icon-512.webp",
  "google-logo.webp",
  "email-logo.webp",
];

// How long a page waits for the server before the saved one shows:
const NAVIGATION_WAIT_MS = 8000;

const pathOf = (url) => new URL(url, SCOPE).pathname;

// This version: a hash of the files' names and revisions.
const hash = (text) => {
  let value = 0x811c9dc5;
  for (let i = 0; i < text.length; i += 1) {
    value ^= text.charCodeAt(i);
    value = Math.imul(value, 0x01000193) >>> 0;
  }
  return value.toString(16).padStart(8, "0");
};
const VERSION = hash(FILES.map(({ url, revision }) => `${url} ${revision}`).join("\n"));
const APP_CACHE = `${APP_PREFIX}${VERSION}`;

const INDEX = pathOf("index.html");
const byPath = new Map(FILES.map((file) => [pathOf(file.url), file]));
PUBLIC_FILES.forEach((name) => byPath.set(pathOf(name), { url: name, revision: VERSION }));
const appFiles = [...byPath.entries()].filter(([, file]) => !file.later);

// The headers for several threads, on the page and its workers (demo):
const ISOLATION_HEADERS = {
  "Cross-Origin-Opener-Policy": "same-origin",
  "Cross-Origin-Embedder-Policy": "require-corp",
  "Cross-Origin-Resource-Policy": "same-origin",
};

const isolate = (response) => {
  // Redirects and answers without content are passed on as they are:
  if (!ISOLATE || response.status === 0 || [204, 205, 304].includes(response.status)) {
    return response;
  }
  const headers = new Headers(response.headers);
  Object.entries(ISOLATION_HEADERS).forEach(([name, value]) => headers.set(name, value));
  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers,
  });
};

const isHtml = (response) =>
  (response.headers.get("content-type") ?? "").includes("text/html");

// A file as the server has it now, if it answers with it (a missing file is
// answered with the page itself by some hosts, which mustn't be saved as it):
const download = async (path) => {
  const response = await fetch(new URL(path, SCOPE), { cache: "reload" });
  if (!response.ok) throw new Error(`${path}: ${response.status}`);
  if (isHtml(response) && path !== INDEX) throw new Error(`${path}: a page`);
  return response;
};

// The previous versions' caches, newest first (to copy unchanged files from):
const previousCaches = async () =>
  (await caches.keys())
    .filter((name) => name.startsWith(APP_PREFIX) && name !== APP_CACHE)
    .reverse();

/**
 * Saves the app's files that this version doesn't have yet: those with a hash
 * in their name come from a previous version when it has them, the others
 * from the server.
 * @param {string[]} paths - Which files.
 * @returns {Promise<number>} How many couldn't be saved.
 */
const saveFiles = async (paths) => {
  const cache = await caches.open(APP_CACHE);
  const previous = await Promise.all((await previousCaches()).map((name) => caches.open(name)));
  let failed = 0;
  // A few at a time:
  const queue = [...paths];
  const worker = async () => {
    while (queue.length) {
      const path = queue.shift();
      try {
        if (await cache.match(path)) continue;
        const unchanged = byPath.get(path)?.revision
          ? undefined
          : (await Promise.all(previous.map((old) => old.match(path)))).find(Boolean);
        await cache.put(path, unchanged ?? (await download(path)));
      } catch (error) {
        failed += 1;
        console.warn("[offline] Not saved:", error.message);
      }
    }
  };
  await Promise.all(Array.from({ length: 6 }, worker));
  return failed;
};

// The page and the files it starts with (its scripts and styles), which the
// first install saves before it takes over, so the page can be isolated
// (demo) without waiting for the rest:
const firstFiles = async () => {
  const page = await (await download(INDEX)).text();
  const linked = [...page.matchAll(/(?:src|href)="([^"]+)"/g)]
    .map(([, url]) => pathOf(url))
    .filter((path) => byPath.has(path));
  return [INDEX, ...linked, ...PUBLIC_FILES.map(pathOf)];
};

const saveApp = () => saveFiles(appFiles.map(([path]) => path));

self.addEventListener("install", (event) => {
  event.waitUntil(
    (async () => {
      // (The demo's earlier worker, isolation.worker.js, is replaced at once.)
      if (self.registration.active?.scriptURL.includes("/service-worker.js")) {
        // An update: all of it, before it's offered.
        if ((await saveApp()) > 0) throw new Error("The update couldn't be saved.");
        return;
      }
      // The first install: it takes over right away; the page asks for the
      // rest then ("save-app").
      await saveFiles(await firstFiles());
      await self.skipWaiting();
    })(),
  );
});

// The runtimes this version no longer has:
const pruneRuntimes = async () => {
  const cache = await caches.open(RUNTIMES);
  const kept = new Set(FILES.filter((file) => file.later).map((file) => pathOf(file.url)));
  await Promise.all(
    (await cache.keys())
      .filter((request) => !kept.has(new URL(request.url).pathname))
      .map((request) => cache.delete(request)),
  );
};

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      await Promise.all(
        (await previousCaches()).map((name) => caches.delete(name)),
      );
      await pruneRuntimes().catch(() => {});
      await self.clients.claim();
    })(),
  );
});

const withTimeout = (promise, ms) =>
  new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error("No answer")), ms);
    promise.then(
      (value) => {
        clearTimeout(timer);
        resolve(value);
      },
      (error) => {
        clearTimeout(timer);
        reject(error);
      },
    );
  });

// Shown when the app was never saved and the server doesn't answer:
const offlinePage = () =>
  new Response(
    `<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Chat Horizon</title>
<body style="font-family: system-ui, sans-serif; background: #0e1117; color: #e6e6e6; padding: 2rem">
<h1 style="font-size: 1.3rem">You're offline</h1>
<p>Chat Horizon isn't saved in this browser yet. Open it once with a connection, then it works offline.</p>
<button onclick="location.reload()">Try again</button></body>`,
    { status: 503, headers: { "Content-Type": "text/html; charset=utf-8" } },
  );

const savedPage = async () =>
  (await caches.open(APP_CACHE).then((cache) => cache.match(INDEX))) ??
  (await caches.match(INDEX));

const openPage = async (event) => {
  const fromServer = fetch(event.request);
  // Its failure is handled below, whenever it comes:
  fromServer.catch(() => {});
  try {
    return isolate(await withTimeout(fromServer, NAVIGATION_WAIT_MS));
  } catch {
    const saved = await savedPage();
    if (saved) return isolate(saved);
    // Not saved: wait for the server after all.
    return fromServer.then(isolate, offlinePage);
  }
};

// A file of the app: from this version's cache, otherwise from the server
// (and saved, unless it's the page). A runtime goes in its own cache.
const openFile = async (request, path) => {
  const file = byPath.get(path);
  const cacheName = file.later ? RUNTIMES : APP_CACHE;
  const cache = await caches.open(cacheName);
  const saved = (await cache.match(path)) ?? (await caches.match(path));
  if (saved) return isolate(saved);
  const response = await fetch(request);
  if (response.ok && !isHtml(response)) {
    await cache.put(path, response.clone()).catch(() => {});
  }
  return isolate(response);
};

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  // Other sites (the models' downloads), and the API, as they are:
  if (url.origin !== SCOPE.origin || !url.pathname.startsWith(SCOPE.pathname)) return;
  if (url.pathname.startsWith(API)) return;
  // A part of a file (range): as it is.
  if (request.headers.has("range")) return;

  if (request.mode === "navigate") {
    event.respondWith(openPage(event));
  } else if (byPath.has(url.pathname) && url.pathname !== INDEX) {
    event.respondWith(openFile(request, url.pathname));
  } else if (ISOLATE && request.destination === "worker") {
    event.respondWith(fetch(request).then(isolate));
  }
});

// How much of this version is saved: { version, saved, total, bytes }.
const appStatus = async () => {
  const cache = await caches.open(APP_CACHE);
  const saved = await Promise.all(appFiles.map(([path]) => cache.match(path)));
  return {
    version: VERSION,
    saved: saved.filter(Boolean).length,
    total: appFiles.length,
    bytes: appFiles.reduce((sum, [, file]) => sum + (file.bytes ?? 0), 0),
  };
};

// Messages from the page (serviceWorker.js), answered on their port:
// - "save-app": saves what's missing of this version, then its status;
// - "status": its status;
// - "skip-waiting": a waiting update takes over (the page runs it already);
// - "has-page": whether `paths` (a page's scripts and styles) are all this
//   version's, i.e. the page already runs it.
self.addEventListener("message", (event) => {
  const { type } = event.data ?? {};
  const reply = (work) =>
    event.waitUntil(
      work.then(
        (value) => event.ports[0]?.postMessage({ ok: true, ...value }),
        (error) => event.ports[0]?.postMessage({ ok: false, error: error.message }),
      ),
    );
  if (type === "skip-waiting") {
    self.skipWaiting();
  } else if (type === "save-app") {
    reply(saveApp().then(appStatus));
  } else if (type === "status") {
    reply(appStatus());
  } else if (type === "has-page") {
    const paths = event.data.paths ?? [];
    reply(Promise.resolve({ current: paths.length > 0 && paths.every((path) => byPath.has(path)) }));
  }
});
