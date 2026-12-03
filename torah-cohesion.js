(function () {
  'use strict';
  var page = document.getElementById('torah-v2');
  if (!page || page.dataset.cohesionReady) return;
  page.dataset.cohesionReady = '1';
  var hint = page.querySelector('.carousel-hint');
  if (hint) hint.remove();
  var track = page.querySelector('.lesson-track');
  if (track) track.removeAttribute('aria-describedby');
  var frame = page.querySelector('#torah-native-form');
  if (!frame) return;
  function styleRegistration() {
    try {
      var doc = frame.contentDocument;
      if (!doc || !doc.head || doc.getElementById('torah-cohesive-form')) return;
      var style = doc.createElement('style');
      style.id = 'torah-cohesive-form';
      style.textContent = `
        .cco_templatelates_content .form-all{background:#fffdf9!important;border-color:#e0d5c8!important;border-radius:10px!important;padding:32px!important;}
        .cco_templatelates_content .reg-title{font:400 36px/1.15 Georgia,serif!important;margin:10px 0 14px!important;color:#49313a!important;}
        .cco_templatelates_content .reg-intro{font:15px/1.65 Arial,sans-serif!important;color:#71645c!important;}
        .cco_templatelates_content .form-label-left,.cco_templatelates_content .form-label-top{color:#49313a!important;font:600 14px/1.5 Arial,sans-serif!important;}
        .cco_templatelates_content input[type=text],.cco_templatelates_content input[type=email],.cco_templatelates_content select,.cco_templatelates_content textarea,
        .cco_templatelates_content #id_1 #input_1,.cco_templatelates_content #id_12 #input_12,.cco_templatelates_content #id_4 #input_4,.cco_templatelates_content #id_6 #input_6,.cco_templatelates_content #id_7 #input_7,.cco_templatelates_content #id_8 #input_8{
          min-height:52px!important;height:52px!important;border:1px solid #d9cbbd!important;background:#fffefa!important;border-radius:7px!important;padding:13px 14px!important;font:16px/1.5 Arial,sans-serif!important;box-shadow:none!important;
        }
        .cco_templatelates_content textarea,.cco_templatelates_content #id_8 #input_8{height:110px!important;}
        .cco_templatelates_content #id_4 #input_4,.cco_templatelates_content #id_6 #input_6{
          appearance:none!important;-webkit-appearance:none!important;padding-right:40px!important;
          background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 12 8'%3E%3Cpath d='m1 1 5 5 5-5' fill='none' stroke='%2360303b' stroke-width='1.5'/%3E%3C/svg%3E")!important;
          background-repeat:no-repeat!important;background-position:right 16px center!important;background-size:12px 8px!important;
        }
        .cco_templatelates_content input:focus-visible,.cco_templatelates_content select:focus-visible,.cco_templatelates_content textarea:focus-visible{outline:2px solid #60303b!important;outline-offset:3px!important;}
        #torah-class-dates .torah-class-date-options{grid-template-columns:repeat(auto-fit,minmax(min(100%,210px),1fr));gap:10px;}
        #torah-class-dates legend{font:600 14px/1.5 Arial,sans-serif;color:#49313a;margin-bottom:10px;}
        #torah-class-dates label{min-height:54px;padding:12px 14px;border:1px solid #ded2c4;border-radius:7px;background:#faf6ef;color:#49313a;font:15px/1.45 Arial,sans-serif;gap:10px;}
        #torah-class-dates label:has(:checked){background:#f3ece7;border-color:#94717b;color:#49313a;box-shadow:0 2px 8px -6px rgba(60,32,38,.25);}
        #torah-class-dates label span{color:inherit!important;}
        #torah-class-dates input{width:18px;height:18px;accent-color:#60303b!important;}
        #torah-class-dates label:has(:checked) input{accent-color:#60303b!important;}
        .cco_templatelates_content #input_2{background:#60303b!important;min-height:50px!important;padding:15px 26px!important;border-radius:6px!important;}
        @media(max-width:600px){
          .cco_templatelates_content .form-all{padding:22px 20px!important;}
          .cco_templatelates_content .reg-title{font-size:30px!important;}
          #torah-class-dates .torah-class-date-options{grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;}
          #torah-class-dates label{font-size:13px;padding:10px;gap:7px;}
        }
        @media(max-width:280px){#torah-class-dates .torah-class-date-options{grid-template-columns:minmax(0,1fr);}}
        @media(forced-colors:active){.cco_templatelates_content #id_4 #input_4,.cco_templatelates_content #id_6 #input_6{appearance:auto!important;-webkit-appearance:menulist!important;background-image:none!important;}}
      `;
      doc.head.appendChild(style);
    } catch (error) { /* The native form remains usable if its document cannot be styled. */ }
  }
  frame.addEventListener('load', styleRegistration);
  styleRegistration();
})();
