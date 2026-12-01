
// reset button
const reset = document.querySelector('.color-reset button');

// manually entered fields
const form_bgColour = document.getElementById("bgColour")
const form_textColour = document.getElementById("textColour")
const form_pageColour = document.getElementById("pageColour")

// default colour controls
const saveDefault_button = document.getElementById("saveDefault")
const clearDefault_button = document.getElementById("clearDefault")
const defaultStatus = document.getElementById("defaultStatus")

//presets
const grey_preset = document.getElementById("grey")
const slate_preset = document.getElementById("slate")
const jet_preset = document.getElementById("jet")

function getActiveTab() {
  return browser.tabs.query({active: true, currentWindow: true});
}


// listeners for preset buttons
grey_preset.onclick = () => {
  let colours = {
    preset: 'Grey',
    txtColour: '#f2f2f2',
    bgColour: '#666666',
    pgColour: '#b0b0b0'
  }

  sendCookie(colours);
  resetInputs();
}

slate_preset.onclick = () => {
  let colours = {
    preset: 'Slate',
    txtColour: '#f2f2f2',
    bgColour: '#262626',
    pgColour: '#b1b1b1'
  }

  sendCookie(colours);
  resetInputs();
}

jet_preset.onclick = () => {
  let colours = {
    preset: 'Jet',
    txtColour: '#f2f2f2',
    bgColour: '#000000',
    pgColour: '#8c8c8c'
  }

  sendCookie(colours);
  resetInputs();
}


/* Manually entered fields */
document.getElementById("submit_manual").addEventListener("click", () => {

  // Grab the input values
  let colours = {
    bgColour: form_bgColour.value.trim() || null,
    pgColour: form_pageColour.value.trim() || null,
    txtColour: form_textColour.value.trim() || null
  };

  sendCookie(colours);
});


/* reset background and form */
reset.onclick = function() {
  getActiveTab().then((tabs) => {
    let activeTab = tabs[0];

    browser.tabs.sendMessage(activeTab.id, {reset: true});
    browser.cookies.remove({
      url: activeTab.url,
      name: "DarkerDocs" 
    })
  }); 

  resetInputs();
}

//reset form fields
function resetInputs(){
  form_bgColour.value = "";
  form_textColour.value = "";
  form_pageColour.value = "";
}

// send cookie
function sendCookie(package){

  getActiveTab().then((tabs) => {
    let activeTab = tabs[0];

    //send message to change appearance immediately
    browser.tabs.sendMessage(activeTab.id, package);

    //set the cookie
    browser.cookies.set({
      url: activeTab.url,
      name: "DarkerDocs", 
      value: JSON.stringify(package)
    })
    
  })
}

/* save the colours currently applied to this doc as the default for all docs */
saveDefault_button.onclick = () => {
  getActiveTab().then((tabs) => {
    return browser.tabs.sendMessage(tabs[0].id, {getColours: true});
  }).then((colours) => {
    if (colours) {
      return browser.storage.local.set({defaultColours: colours}).then(showDefaultStatus);
    }
    defaultStatus.textContent = "Apply a preset or custom colours first";
  }).catch(() => {
    defaultStatus.textContent = "Open a Google Doc first";
  });
}

/* clear the saved default */
clearDefault_button.onclick = () => {
  browser.storage.local.remove("defaultColours").then(showDefaultStatus);
}

// show what the current default is
function showDefaultStatus() {
  browser.storage.local.get("defaultColours").then((result) => {
    let d = result.defaultColours;
    if (d) {
      defaultStatus.textContent = "Default: bg " + (d.bgColour || "-") +
        ", text " + (d.txtColour || "-") + ", page " + (d.pgColour || "-") +
        (d.preset ? " (" + d.preset + ")" : "");
      clearDefault_button.disabled = false;
    } else {
      defaultStatus.textContent = "No default set";
      clearDefault_button.disabled = true;
    }
  });
}

showDefaultStatus();