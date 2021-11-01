window.addEventListener("DOMContentLoaded", () => {

    //Programming Variables
    var tempblock;
    var total_cards = [];

    //Blocks
    var built_in = "";
    var plugin = "";
    var custom = "";

    var builtin_functions = []; //Builtin functions will be stored here for prototype usage.
    var plugin_functions = []; //Plugin functions will be stored here for prototype usage.
    var custom_functions = []; //Custom functions will be stored here for prototype usage.

    window.electron.load_prototype_functions();

    document.getElementById("event_listener").addEventListener('click', () => {
        elem = document.getElementById("leftcard");
        builtin_functions = JSON.parse(elem.getAttribute('data-builtin_functions'));
        plugin_functions = JSON.parse(elem.getAttribute('data-plugin_functions'));
        custom_functions = JSON.parse(elem.getAttribute('data-custom_functions'));
        for (i = 0; i < builtin_functions.length; i++) {
            createcard(0, builtin_functions[i][0], builtin_functions[i][1])
        }
        for (i = 0; i < plugin_functions.length; i++) {
            createcard(1, plugin_functions[i][0], plugin_functions[i][1])
        }
        for (i = 0; i < custom_functions.length; i++) {
            createcard(2, custom_functions[i][0], custom_functions[i][1])
        }
        //Default Block Tab
        document.querySelector("#built_in").click();
    })

    /*
    //Create elements
    //Built in
    createcard(0, "Translate", "Translates the language to English.")
    //createcard(0, "Spell Check", "Corrects the spelling mistakes.")
    createcard(0, "Wikipedia", "Wikipedia Search")
    //Plugin
    createcard(1, "DDG", "Duck Duck Go Search Engine")
    createcard(1, "Spotify", "Searches music for you.")
    createcard(1, "Games", "Will search game details for you.")
    //Custom
    createcard(2, "Random Number", "Translates the language to English.")
    createcard(2, "Order Food", "Will order foods for you.")
    createcard(2, "Send Notification", "Will send notifications")*/

    //Create card with array configuration
    function createcard(type, name, description) {
        total_cards.push(name);
        create(type, name, description);
    }

    //Creates blocks with types
    function create(type, name, description, icon) {
        if (type == 0) {
            built_in += '<div class="blockelem create-flowy noselect" id="' + name + '"> <input type="hidden" name= "blockelemtype" class="blockelemtype"> <div class="grabme"> <img src="./img/grabme.svg"> </div> <div class="blockin"> <div class="blockico"> <span></span> <img src="./img/eye.svg"> </div> <div class="blocktext"> <p class="blocktitle">' + name + '</p> <p class="blockdesc">' + description + '</p> </div> </div> </div>'
        }
        if (type == 1) {
            plugin += '<div class="blockelem create-flowy noselect" id="' + name + '"> <input type="hidden" name= "blockelemtype" class="blockelemtype"> <div class="grabme"> <img src="./img/grabme.svg"> </div> <div class="blockin"> <div class="blockico"> <span></span> <img src="./img/eye.svg"> </div> <div class="blocktext"> <p class="blocktitle">' + name + '</p> <p class="blockdesc">' + description + '</p> </div> </div> </div>'
        }
        if (type == 2) {
            custom += '<div class="blockelem create-flowy noselect" id="' + name + '"> <input type="hidden" name= "blockelemtype" class="blockelemtype"> <div class="grabme"> <img src="./img/grabme.svg"> </div> <div class="blockin"> <div class="blockico"> <span></span> <img src="./img/eye.svg"> </div> <div class="blocktext"> <p class="blocktitle">' + name + '</p> <p class="blockdesc">' + description + '</p> </div> </div> </div>'
        }
    }

    //Initialization
    flowy(document.getElementById("canvas"), onDrag, onRelease, onSnap, onRearrange);

    //Adding Event Listeners
    function addEventListenerMulti(type, listener, capture, selector) {
        var nodes = document.querySelectorAll(selector);
        for (var i = 0; i < nodes.length; i++) {
            nodes[i].addEventListener(type, listener, capture);
        }
    }

    // When a block snaps with another one
    function onSnap(drag) {
        var grab = drag.querySelector(".grabme");
        grab.parentNode.removeChild(grab);
        var blockin = drag.querySelector(".blockin");
        blockin.parentNode.removeChild(blockin);
        var title = blockin.querySelector(".blocktitle").innerHTML;
        var description = blockin.querySelector(".blockdesc").innerHTML;
        drag.innerHTML += "<div class='blockyleft'><img src='./img/eyeblue.svg' ><p class='blockyname'>" + title + "</p></div><div class='blockydiv'></div><div class='blockyinfo'>" + description + "</div>";
        Materialize.toast('Added ' + title, 3000);
        return true;
    }

    //On Element Started dragging.
    function onDrag(block) {
        block.classList.add("blockdisabled");
        tempblock = block;
    }

    //On Element dropped in panel.
    function onRelease() {
        if (tempblock) {
            tempblock.classList.remove("blockdisabled");
        }
    }

    // When a block is rearranged
    function onRearrange(block, parent) {
        return true;
    }

    //Disabled click view
    var disabledClick = function () {
        document.querySelector(".navactive").classList.add("navdisabled");
        document.querySelector(".navactive").classList.remove("navactive");
        this.classList.add("navactive");
        this.classList.remove("navdisabled");
        if (this.getAttribute("id") == "built_in") {
            document.getElementById("blocklist").innerHTML = built_in;
        } else if (this.getAttribute("id") == "plugin") {
            document.getElementById("blocklist").innerHTML = plugin;
        } else if (this.getAttribute("id") == "custom") {
            document.getElementById("blocklist").innerHTML = custom;
        }
    }

    //Search Block
    document.getElementById("search_blocks").addEventListener('input', () => {
        var blocks = document.getElementById("blocklist").querySelectorAll(".blockelem");
        for (i = 0; i < blocks.length; i++) {
            if (blocks[i].id.toLowerCase().includes(document.getElementById("search_blocks").value.toLowerCase())) {
                blocks[i].style.display = "block";
            }
            else {
                blocks[i].style.display = "none";
            }
        }
    })

    //Set Event Listeners
    addEventListenerMulti("click", disabledClick, false, ".side");

    //Right Click event listener
    var remove_element = function (event) {
        switch (event.which) {
            case 3:
                if (event.target.className.includes("blockelem")) {
                    flowy.deleteBlock(event.target.querySelector(".blockid").getAttribute("value"))
                    Materialize.toast('Deleted ' + event.target.id, 3000);
                }
        }
    }

    //Event Listeners
    addEventListener("mousedown", remove_element, false);

    var import_json = { "html": "\n    <div class=\"blockelem noselect block\" id=\"Translate\" style=\"left: 358px; top: 115.4px;\"> <input type=\"hidden\" name=\"blockelemtype\" class=\"blockelemtype\">   <input type=\"hidden\" name=\"blockid\" class=\"blockid\" value=\"0\"><div class=\"blockyleft\"><img src=\"./img/eyeblue.svg\"><p class=\"blockyname\">Translate</p></div><div class=\"blockydiv\"></div><div class=\"blockyinfo\">Translates the language to English.</div></div><div class=\"blockelem noselect block\" id=\"Translate\" style=\"left: 0px; top: 310.4px;\"> <input type=\"hidden\" name=\"blockelemtype\" class=\"blockelemtype\">   <input type=\"hidden\" name=\"blockid\" class=\"blockid\" value=\"1\"><div class=\"blockyleft\"><img src=\"./img/eyeblue.svg\"><p class=\"blockyname\">Translate</p></div><div class=\"blockydiv\"></div><div class=\"blockyinfo\">Translates the language to English.</div></div><div class=\"arrowblock\" style=\"left: 154px; top: 230.4px;\"><input type=\"hidden\" class=\"arrowid\" value=\"1\"><svg preserveAspectRatio=\"none\" fill=\"none\" xmlns=\"http://www.w3.org/2000/svg\"><path d=\"M343 0L343 40L5 40L5 80\" stroke=\"#C5CCD0\" stroke-width=\"2px\"></path><path d=\"M0 75H10L5 80L0 75Z\" fill=\"#C5CCD0\"></path></svg></div><div class=\"blockelem noselect block\" id=\"Spell Check\" style=\"left: 338px; top: 310.4px;\"> <input type=\"hidden\" name=\"blockelemtype\" class=\"blockelemtype\">   <input type=\"hidden\" name=\"blockid\" class=\"blockid\" value=\"2\"><div class=\"blockyleft\"><img src=\"./img/eyeblue.svg\"><p class=\"blockyname\">Spell Check</p></div><div class=\"blockydiv\"></div><div class=\"blockyinfo\">Corrects the spelling mistakes.</div><div class=\"indicator invisible\" style=\"left: 154px; top: 115px;\"></div></div><div class=\"arrowblock\" style=\"left: 477px; top: 230.4px;\"><input type=\"hidden\" class=\"arrowid\" value=\"2\"><svg preserveAspectRatio=\"none\" fill=\"none\" xmlns=\"http://www.w3.org/2000/svg\"><path d=\"M20 0L20 40L20 40L20 80\" stroke=\"#C5CCD0\" stroke-width=\"2px\"></path><path d=\"M15 75H25L20 80L15 75Z\" fill=\"#C5CCD0\"></path></svg></div><div class=\"blockelem noselect block\" id=\"Spell Check\" style=\"left: 676px; top: 310.4px;\"> <input type=\"hidden\" name=\"blockelemtype\" class=\"blockelemtype\">   <input type=\"hidden\" name=\"blockid\" class=\"blockid\" value=\"3\"><div class=\"blockyleft\"><img src=\"./img/eyeblue.svg\"><p class=\"blockyname\">Spell Check</p></div><div class=\"blockydiv\"></div><div class=\"blockyinfo\">Corrects the spelling mistakes.</div></div><div class=\"arrowblock\" style=\"left: 477px; top: 230.4px;\"><input type=\"hidden\" class=\"arrowid\" value=\"3\"><svg preserveAspectRatio=\"none\" fill=\"none\" xmlns=\"http://www.w3.org/2000/svg\"><path d=\"M20 0L20 40L358 40L358 80\" stroke=\"#C5CCD0\" stroke-width=\"2px\"></path><path d=\"M353 75H363L358 80L353 75Z\" fill=\"#C5CCD0\"></path></svg></div><div class=\"blockelem noselect block\" id=\"Translate\" style=\"left: 338px; top: 505.4px;\"> <input type=\"hidden\" name=\"blockelemtype\" class=\"blockelemtype\">   <input type=\"hidden\" name=\"blockid\" class=\"blockid\" value=\"4\"><div class=\"blockyleft\"><img src=\"./img/eyeblue.svg\"><p class=\"blockyname\">Translate</p></div><div class=\"blockydiv\"></div><div class=\"blockyinfo\">Translates the language to English.</div></div><div class=\"arrowblock\" style=\"left: 477px; top: 425.4px;\"><input type=\"hidden\" class=\"arrowid\" value=\"4\"><svg preserveAspectRatio=\"none\" fill=\"none\" xmlns=\"http://www.w3.org/2000/svg\"><path d=\"M20 0L20 40L20 40L20 80\" stroke=\"#C5CCD0\" stroke-width=\"2px\"></path><path d=\"M15 75H25L20 80L15 75Z\" fill=\"#C5CCD0\"></path></svg></div>", "blockarr": [{ "childwidth": 994, "parent": -1, "id": 0, "x": 497, "y": 172.90000915527344, "width": 318, "height": 115 }, { "childwidth": 0, "parent": 0, "id": 1, "x": 159, "y": 367.8999938964844, "width": 318, "height": 115 }, { "childwidth": 318, "parent": 0, "id": 2, "x": 497, "y": 367.8999938964844, "width": 318, "height": 115 }, { "childwidth": 0, "parent": 0, "id": 3, "x": 835, "y": 367.8999938964844, "width": 318, "height": 115 }, { "childwidth": 0, "parent": 2, "id": 4, "x": 497, "y": 562.9000244140625, "width": 318, "height": 115 }], "blocks": [{ "id": 0, "parent": -1, "data": [{ "name": "blockelemtype", "value": "" }, { "name": "blockid", "value": "0" }], "attr": [{ "class": "blockelem noselect block" }, { "id": "Translate" }, { "style": "left: 358px; top: 115.4px;" }] }, { "id": 1, "parent": 0, "data": [{ "name": "blockelemtype", "value": "" }, { "name": "blockid", "value": "1" }], "attr": [{ "class": "blockelem noselect block" }, { "id": "Translate" }, { "style": "left: 0px; top: 310.4px;" }] }, { "id": 2, "parent": 0, "data": [{ "name": "blockelemtype", "value": "" }, { "name": "blockid", "value": "2" }], "attr": [{ "class": "blockelem noselect block" }, { "id": "Spell Check" }, { "style": "left: 338px; top: 310.4px;" }] }, { "id": 3, "parent": 0, "data": [{ "name": "blockelemtype", "value": "" }, { "name": "blockid", "value": "3" }], "attr": [{ "class": "blockelem noselect block" }, { "id": "Spell Check" }, { "style": "left: 676px; top: 310.4px;" }] }, { "id": 4, "parent": 2, "data": [{ "name": "blockelemtype", "value": "" }, { "name": "blockid", "value": "4" }], "attr": [{ "class": "blockelem noselect block" }, { "id": "Translate" }, { "style": "left: 338px; top: 505.4px;" }] }] }
    flowy.import(import_json)

    //Check for deleted function.
    deleted_functions();

    //Functions to check deleted functions to remove cards.
    function deleted_functions() {
        //Looping to warn deleted plugin
        current_blocks = flowy.output()["blocks"];
        for (i = 0; i < current_blocks.length; i++) {
            if (!total_cards.includes(current_blocks[i]["attr"][1]["id"])) {
                var card_id = current_blocks[i]["id"]
                document.querySelector('input[value="' + card_id + '"]').parentElement.style.backgroundColor = "#fd6b6b"
                document.querySelector('input[value="' + card_id + '"]').parentElement.querySelector('p.blockyname').style.color = "#ffffff"
                document.querySelector('input[value="' + card_id + '"]').parentElement.querySelector('div.blockyinfo').style.color = "#ffffff"
            }
        }
        document.getElementById("show_card_warning_wrapper").style.display = "block";
        document.getElementById("delete_warning_button").style.display = "block";
    }

    //Adding button event listeners for warning wrapper for yes button.
    document.getElementById("show_card_warning_yes").addEventListener('click', () => {
        current_blocks = flowy.output()["blocks"];
        for (i = 0; i < current_blocks.length; i++) {
            if (!total_cards.includes(current_blocks[i]["attr"][1]["id"])) {
                var card_id = current_blocks[i]["id"]
                flowy.deleteBlock(card_id)
            }
        }
        document.getElementById("show_card_warning_wrapper").style.display = "none";
        document.getElementById("delete_warning_button").style.display = "none";
    })

    //Adding button event listeners for warning wrapper for no button.
    document.getElementById("show_card_warning_no").addEventListener('click', () => {
        document.getElementById("show_card_warning_wrapper").style.display = "none";
    })

    //Adding button even listeners for delete_warning_button.
    document.getElementById("delete_warning_button").addEventListener('click', () => {
        document.getElementById("show_card_warning_wrapper").style.display = "block";
    })

});
