// New from template (Clint, 2026-12-04: templates are files he chooses): any drawing saved from 454 Design, opened
// as the start of a new one. Its material, layers, shapes, toolpaths and parameters come with it; its file, its name
// (which names the G-code and the job sheet) and its history don't. So the new drawing is untitled, Save asks where
// to save it, and the template's file is never written. In the desktop app the template is picked in a file window of
// its own that doesn't put it on Open recent (design-files.js), so it can't be reopened by mistake and saved over.
var FROM_TPL_TYPES = [{ description: '454 Design drawings', accept: { 'application/json': ['.json'] } }];

function newFromTemplate(){
  var DF = desktopFiles();
  if (DF){
    return DF.open('template').then(function (items){
      if (!items || !items.length) return false;
      return fromTplText(new TextDecoder().decode(items[0].data), items[0].name);
    }, function (e){ toast('err', 'Couldn’t open that', (e && e.message) || String(e)); return false; });
  }
  if (window.showOpenFilePicker){
    return window.showOpenFilePicker({ id: 'design-template', multiple: false, types: FROM_TPL_TYPES })
      .then(function (hs){ return hs[0].getFile(); })
      .then(function (f){ return f.text().then(function (t){ return fromTplText(t, f.name); }); })
      .catch(function (e){ if (!(e && e.name === 'AbortError')) toast('err', 'Couldn’t open that', (e && e.message) || String(e)); return false; });
  }
  var inp = document.createElement('input');                  // browsers without a file window to call: the page's own
  inp.type = 'file'; inp.accept = '.json';
  inp.addEventListener('change', function (){
    var f = inp.files && inp.files[0];
    if (f) f.text().then(function (t){ fromTplText(t, f.name); });
  });
  inp.click();
  return Promise.resolve(false);
}
// The template's text: a drawing, or said why not
function fromTplText(text, fileName){
  var d = null;
  try { d = JSON.parse(text); } catch (e) { d = null; }
  if (!d || typeof d !== 'object' || !d.stock || !Array.isArray(d.ents)){
    toast('err', 'Not a 454 Design drawing', fileName + ' isn’t a drawing saved from 454 Design, so it can’t be a template. ' +
          'Any drawing can: set one up, then Save As into a folder for your templates.');
    return false;
  }
  return fromTplStart(d, fileName);
}
function fromTplStart(d, fileName){
  var base = String(fileName || 'template').replace(/(\.454)?\.json$/i, '');
  delete d.history;                                            // its steps made the template, not this drawing
  delete d.name;                                               // named after the new drawing when it's saved, not the template
  OPEN_HANDLE = null; OPEN_PATH = null;                        // no file to go back to: Save asks where
  openDrawing(d, fileName, 'New from template ' + base);       // (an unsaved drawing open is put aside, as for Open)
  markSaved(null);                                             // untitled, and nothing changed yet
  jobOpen();                                                   // as for a new drawing: what it's for, and the thickness to check
  toast('ok', 'New drawing from “' + base + '”', 'The template’s file isn’t changed: Save asks where to save this drawing. ' +
        'Check the material’s thickness in Job setup before cutting.');
  return true;
}
