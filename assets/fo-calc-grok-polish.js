(function(){
  function paintShadow(root){
    if(!root) return;
    var s = document.createElement('style');
    s.textContent = '.tick .R{color:#8A4B00!important}.tick.chat .R{color:#4E2F96!important} :host, *, button, .burger, .x { font-family:"DM Sans",system-ui,sans-serif!important; --mono:"DM Sans",system-ui,sans-serif; }';
    root.appendChild(s);
  }
  var h = document.getElementById('fo-header');
  var f = document.getElementById('fo-footer');
  paintShadow(h && h.shadowRoot);
  paintShadow(f && f.shadowRoot);
})();
