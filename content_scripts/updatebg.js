browser.runtime.onMessage.addListener(updateBg);

// set once colours/reset have been explicitly sent for this doc, so the
// saved default never overwrites a per-doc choice that arrived first
let explicitlyStyled = false;

// colours currently applied to this doc (null if unstyled)
let currentColours = null;

// apply the saved default colours (if any) as soon as the doc loads
browser.storage.local.get("defaultColours").then((result) => {
  if (result.defaultColours && !explicitlyStyled) {
    applyColours(result.defaultColours);
  }
});

// handle messages from the popup / background script
function updateBg(request, sender, sendResponse) {
  // popup asking what's applied (used by "Save as Default")
  if (request.getColours) {
    return Promise.resolve(currentColours);
  }

  if (request.bgColour || request.txtColour || request.pgColour){
    explicitlyStyled = true;
    applyColours(request);
  } else if (request.reset){
    explicitlyStyled = true;
    removeStyle();
  }
}

function removeStyle() {
  currentColours = null;
  let oldStyle = document.getElementsByClassName("rayStyleSheet")[0]
  if (oldStyle != null){
    oldStyle.remove()
  }
}

// function that updates the page styling
function applyColours(request) {
  currentColours = {
    bgColour: request.bgColour || null,
    pgColour: request.pgColour || null,
    txtColour: request.txtColour || null,
    preset: request.preset || null
  };
  {
    console.log("colour update!")

    //reset previous style sheet
    let newStyle = document.getElementsByClassName("rayStyleSheet")[0]
    if (newStyle != null){
      newStyle.remove()
    }

    var styleSheet = document.createElement("style")
    styleSheet.className = "rayStyleSheet"

    const textColour = request.txtColour;
    const pageColour = request.pgColour;
    const bgColour = request.bgColour;

    const blueAccent = "#5757ff"
    const blueAccent2 = "#8080ff"
    const redAccent = "#ee6464"

    var master_styles = "";

    //if page colour is specified, set it
    if (pageColour){

      /* 
        page colour
        add more tabs
        comment box

        also accents
      */

      let page_style = `

        /* page colour */
        rect {
          fill: ${pageColour};
        }

        /* newer Docs page containers (kept minimal: broader rules were
           painting over the document text) */
        .kix-page-paginated,
        .kix-page {
          background-color: ${pageColour} !important;
        }

        /* tabs / outline side panel (current + older class names) */
        .navigation-widget-unified-styling,
        .navigation-widget,
        .navigation-widget-content,
        .outlines-widget,
        .outlines-widget-chaptered,
        .outline-refresh,
        .outline-refresh .navigation-widget-content,
        .chapter-container,
        .navigation-widget-header,
        .outlines-widget-chaptered .kix-outlines-widget-header-contents,
        [class*="outlines-widget"] {
          background-color: ${bgColour || "transparent"} !important;
        }

        /* outer sidebar wrappers stay the backdrop colour so a collapsed
           sidebar doesn't leave a thin page-coloured strip */
        .left-sidebar-container,
        .left-sidebar-container-content,
        [class*="left-sidebar"] {
          background-color: ${bgColour || "transparent"} !important;
        }

        .outlines-widget-chaptered .kix-outlines-widget-header-contents {
          background-color: ${bgColour || "transparent"};
        }

        /* comments */
        .docs-grille-gm3.docs-gm .docos-anchoreddocoview.docos-docoview-active,
        .docs-grille-gm3.docs-gm .docos-anchoreddocoview.docos-docoview-active:hover,
        .docs-grille-gm3.docs-gm .docos-comments-pe .docos-docoview-active .docos-anchoreddocoview-internal,
        .docs-grille-gm3.docs-gm .docos-comments-pe .docos-docoview-active.docos-anchoreddocoview:hover .docos-anchoreddocoview-internal,
        .docs-grille-gm3.docs-gm .docos-docoview-active .docos-anchoreddocoview-input-pane,
        .docs-grille-gm3.docs-gm .docos-docoview-active .docos-anchoredreplyview,
        .docs-grille-gm3.docs-gm .docos-docoview-active:hover .docos-anchoreddocoview-input-pane,
        .docs-grille-gm3.docs-gm .docos-docoview-active:hover .docos-anchoredreplyview{
          background-color: ${pageColour};
        }

        /* comment text */
        .docs-grille-gm3 .docos-anchoredreplyview .docos-anchoredreplyview-body{
          color: black;
        }

        /* reply comments? */
        .docos-anchoreddocoview .docos-anchoreddocoview-content > .docos-anchoredreplyview:last-of-type,
        .docos-anchoreddocoview .docos-docoview-rootreply:only-child .docos-anchoredreplyview{
          background-color: ${pageColour};
        }

        .docs-grille-gm3 .docos-anchoreddocoview .docos-docoview-rootreply :only-child.docos-anchoredreplyview{
          background-color: ${pageColour};
        }

        /* adding tabs text */
        .outlines-widget-chaptered .navigation-widget-header {
          color: ${textColour || "black"};
        }

        /* background colour of the tab in focus */
        .chapter-item-label-and-buttons-container-selected,
        .chapter-item-label-and-buttons-container-selected:focus-within {
          background: ${blueAccent};
        }

        /* background colour when you hover over unfocused tab */
        .navigation-widget-content:not(.chapter-item-dragged-within) .chapter-item-label-and-buttons-container:not(.chapter-item-label-and-buttons-container-selected):hover {
          background: ${redAccent};
        }

        /* bg colour of background when you hover over already focused tab*/
        .chapter-item-label-and-buttons-container-selected:has(.chapter-item-buttons:focus-within,
        .chapterItemArrowContainer:focus-within,
        .chapterItemIconAddButton:focus-within,
        .chapterItemIconEditButton:focus-within,
        .chapterItemIconSuggestionButton:focus-within),
        .chapter-item-nested .chapter-item-label-and-buttons-container-selected,
        .navigation-widget-content:not(.chapter-item-dragged-within) .chapter-item-label-and-buttons-container-selected:hover:not(:focus-within) {
          background: ${blueAccent2};
        }
      `

      master_styles += page_style
    }
    
    //if text colour is specified, set it
    if (textColour){

      /* 
        Toolbar text
        title textbox border
        comment text
        ruler markings
        progress saved text
      */

      let text_style = `

        .outline-refresh.navigation-widget-unified-styling .navigation-widget-empty-content {
          color: ${textColour};
        }

        .chapter-item .goog-control, .chapter-label-content:not(:hover){
          color: ${textColour};
        }

        .outlines-widget .outlines-widget-chaptered .chapter-container .navigation-item .navigation-item-level-0{
          color: ${textColour};
        }

        /* title textbox highlight */
        .docs-grille-gm3 .docs-title-input:hover {
          border-color: ${textColour};
        }

        .docs-grille-gm3 .docs-title-input:focus {
          color: ${textColour};
        }

        #docs-title-input-label-inner {
          color: ${textColour};
        }

        .docs-grille-gm3 .docs-menubar .goog-control {
          color: ${textColour};
        }

        .docs-grille-gm3 .docs-menubar .goog-control-hover {
          color: black;
        }

        /* ruler number markings */
        .docs-ruler-face-number {
          color: ${textColour};
        }

        /* progress saved text */
        .docs-gm .docs-save-indicator-caption{
          color: ${textColour};
        }
      `
      
      master_styles += text_style
    }

    //if background colour is specified, set it
    if (bgColour){

      /* 
        navigation bar
        behind the page
        behind the toolbar/header
        rulers
        right side menu (that no one uses)
      */

      let bg_style = `

        /* background of navigation labels */
        .navigation-widget-floating-navigation-button.navigation-widget.navigation-widget-chaptered {
          background-color: ${bgColour};
        }

        /* BG behind the page */
        .kix-appview-editor {
          background-color: ${bgColour} !important;
        }

        #docs-bars {
          background-color: ${bgColour};
        }

        #docs-titlebar-container, #docs-header-container {
          background-color: ${bgColour};
        }

        /* title highlight */
        .docs-grille-gm3 .docs-title-input {
            color: ${bgColour};
            z-index: 0;
        }

        /* between toolbar and horizontal ruler */
        #docs-chrome:not(.docs-hub-chrome) {
          background-color: ${bgColour};
        }

        /* for the stubborn top right */
        #docs-header:not(.docs-hub-appbar) .docs-titlebar-buttons {
          background-color: ${bgColour};
        }

        /* main vertical ruler */
        .docs-vertical-ruler .docs-ruler-face {
          background-color: ${bgColour};
        }

        /* vertical ruler (not main ruler) */
        .docs-vertical-ruler {
          background-color: ${bgColour} !important;
        }

        /* vertical border */
        #kix-vertical-ruler {
          border-color: ${bgColour};
        }

        /* horizontal ruler (outside outside) */
        #kix-horizontal-ruler-container {
          background-color: ${bgColour};
        }

        /* horizontal ruler (outside) */
        .docs-horizontal-ruler {
          background-color: ${bgColour} !important;
        }

        /* horizontal ruler (inside) */
        .docs-horizontal-ruler .docs-ruler-face {
          background-color: ${bgColour} !important;
        }
        
        .docs-horizontal-ruler {
          border-bottom-color: ${bgColour};
        }

        /* ruler edge margins */
        .docs-ruler-background {
          background-color: ${bgColour};
        }

        /* right side menu */
        .docs-grille-gm3 .companion-app-switcher-container,
        .docs-grille-gm3 .docs-companion-app-switcher-container {
          background: ${bgColour};
        }

        /* space behind the docs logo */
        #docs-branding-container {
          background-color: ${bgColour};
          z-index: 50;
        }
      
      `

      master_styles += bg_style

    }
    
    //this is header formatting stuff
    master_styles += 
      `
        /* file, edit, etc will be sent behind the title */
        .docs-grille-gm3 .docs-material #docs-menubar,
        .docs-grille-gm3 .docs-material #docs-titlebar-container {
          z-index: 10;
        }

        /* rest of the tool bar */
        #docs-title-outer {
          z-index: 5;
        }

        /* 3 buttons beside title */
        .docs-titlebar-badges {
          z-index: 1
        }
      `

    styleSheet.textContent = master_styles
    // head may not exist yet when running at document_start
    ;(document.head || document.documentElement).appendChild(styleSheet)
  }


}