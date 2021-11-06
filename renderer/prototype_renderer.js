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
    var save_file = ""; //Save file will be stored here for prototype usage.
    var group_path = ""; //Group path will be stored here for prototype usage.
    var prototype_data = null; //Get data for the prototype.

    window.electron.load_prototype_functions();

    document.getElementById("event_listener").addEventListener('click', () => {
        elem = document.getElementById("leftcard");
        builtin_functions = JSON.parse(elem.getAttribute('data-builtin_functions'));
        plugin_functions = JSON.parse(elem.getAttribute('data-plugin_functions'));
        custom_functions = JSON.parse(elem.getAttribute('data-custom_functions'));
        save_file = JSON.parse(elem.getAttribute('data-save_file'));
        group_path = elem.getAttribute('data-group_path');
        prototype_data = elem.getAttribute('data-prototype_data');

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

        if(prototype_data != "undefined"){
            prototype_data = prototype_data.replaceAll('"','');
            prototype_data = window.atob(prototype_data);
            prototype_data = JSON.parse(prototype_data);
            flowy.import(prototype_data);
        }
    })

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
        save_changes(); //Save changes to the file.
    }

    // When a block is rearranged
    function onRearrange(block, parent) {
        save_changes(); //Save changes to the file.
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
        save_changes(); //Save changes to the file.
    }

    //Event Listeners
    addEventListener("mousedown", remove_element, false);

    //Check if save_file is not empty.
    if (save_file.length > 0) {
        flowy.import(save_file);
    }

    //Check for deleted function.
    deleted_functions();

    //Functions to save the changes.
    function save_changes() {
        var changed_save = flowy.output();
        window.electron.save_prototype(window.btoa(JSON.stringify(changed_save)), group_path);
    }

    //Functions to check deleted functions to remove cards.
    function deleted_functions() {
        //Looping to warn deleted plugin
        try {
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
        } catch (e) { }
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
