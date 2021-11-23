window.addEventListener('DOMContentLoaded', () => {

    //Prevent Middle button click (Aux Button)
    $(window).on('mousedown', function (e) {
        if (e.which == 2) {
            e.preventDefault();
            var help_plot = e.target.getAttribute('data-aux');
            window.electron.open_help(help_plot);
        }
    });

    //#region Update
    var update_webview = document.getElementById("update_webview")
    var update_reloaded = null;
    update_webview.addEventListener('dom-ready', () => {
        if (update_reloaded == null) { update_webview.reloadIgnoringCache(); update_reloaded = 1; return; }
        var version = update_webview.getTitle();
        window.electron.update_sidebar_check(version);
    })
    //#endregion

    //#region Side Bar
    document.getElementById("side_home").addEventListener('click', () => {
        select_button(document.getElementById("side_home"));
        change_page(document.getElementById("home"), "Home");
    })
    document.getElementById("side_theme").addEventListener('click', () => {
        select_button(document.getElementById("side_theme"));
        change_page(document.getElementById("theme"), "Theme");
    })
    document.getElementById("side_plugin").addEventListener('click', () => {
        select_button(document.getElementById("side_plugin"));
        change_page(document.getElementById("plugin"), "Plugin");
    })
    document.getElementById("side_teach").addEventListener('click', () => {
        select_button(document.getElementById("side_teach"));
        change_page(document.getElementById("teach"), "Train");
    })
    document.getElementById("side_lab").addEventListener('click', () => {
        select_button(document.getElementById("side_lab"));
        change_page(document.getElementById("lab"), "Lab");
    })
    document.getElementById("side_update").addEventListener('click', () => {
        document.getElementById("update_wrapper").style.display = "block";
        var version = update_webview.getTitle();
        window.electron.update_sidebar_set(version);
    })
    document.getElementById("side_menu").addEventListener('click', () => {
        show_confirmation("Warning", "Would you like to proceed to main menu ?", go_to_main_menu);
    })
    document.getElementById("side_profile").addEventListener('click', () => {

    })
    document.getElementById("update_close").addEventListener('click', () => {
        document.getElementById("update_wrapper").style.display = "none";
    })
    /*document.getElementById("update_wrapper").addEventListener('click', () => {
        document.getElementById("update_wrapper").style.display = "none";
    })*/
    document.getElementById("side_home").click();
    window.electron.update_sidebar_profile();
    function go_to_main_menu() {
        window.electron.go_to_main_menu();
    }
    function select_button(element) {
        var selected_element = document.getElementById("side_menu_selected");
        element.parentNode.insertBefore(selected_element, element.nextSibling);
        selected_element.style.display = "block";
        selected_element.classList.add('side_menu_selected_anim');
        setTimeout(() => {
            selected_element.classList.remove('side_menu_selected_anim');
        }, 500)
    }
    function change_page(selected_page, auxname) {
        var pages = document.querySelectorAll('div.main_body span');
        for (i = 0; i < pages.length; i++) { pages[i].style.display = "none"; }
        selected_page.style.display = "block";

        //Set aux click action for body.
        document.getElementsByTagName("body")[0].setAttribute("data-aux", auxname);
    }
    //#endregion

    //#region Header
    window.electron.update_title();
    window.electron.get_settings_details();
    document.getElementById("header_settings").addEventListener('click', () => {
        document.getElementById("settings_wrapper").style.display = "block";
    })
    document.getElementById("settings_close").addEventListener('click', () => {
        document.getElementById("settings_wrapper").style.display = "none";
    })
    document.getElementById("header_help").addEventListener('click', () => {
        window.electron.open_help();
    })
    document.getElementById("header_mail").addEventListener('click', () => {

    })
    document.getElementById("visit_website").addEventListener('click', () => {
        window.electron.open_website();
    })
    document.getElementById("clear_data").addEventListener('click', () => {
        show_confirmation("Warning", "Clearing Data will remove all users configs and you won't be able to retrieve it back.", clear_data)
    })
    function clear_data() {
        window.electron.clear_all_data();
    }
    //#endregion

    //#region Home
    window.electron.load_home();
    document.getElementById("web_home").addEventListener('click', () => {
        window.electron.home_platform("web");
    })
    document.getElementById("react_home").addEventListener('click', () => {
        window.electron.home_platform("react");
    })
    document.getElementById("linux_home").addEventListener('click', () => {
        window.electron.home_platform("linux");
    })
    document.getElementById("windows_home").addEventListener('click', () => {
        window.electron.home_platform("windows");
    })
    document.getElementById("mac_home").addEventListener('click', () => {
        window.electron.home_platform("mac");
    })
    document.getElementById("source_home").addEventListener('click', () => {

    })
    document.getElementById("general_settings_home").addEventListener('click', () => {
        document.getElementById("general_settings_home_wrapper").style.display = "block";
        document.getElementById("general_general_settings").click();
    })
    document.getElementById("general_settings_home_close").addEventListener('click', () => {
        document.getElementById("general_settings_home_wrapper").style.display = "none";
    })
    document.getElementById("next_page_home").addEventListener('click', () => {
        document.getElementById("side_theme").click();
    })
    document.getElementById("general_general_settings").addEventListener('click', () => {
        select_general_settings_button(document.getElementById("general_general_settings"), document.getElementById("main_body_general_settings"));
    })
    document.getElementById("react_general_settings").addEventListener('click', () => {
        select_general_settings_button(document.getElementById("react_general_settings"), document.getElementById("main_body_react_settings"));
    })
    document.getElementById("mac_general_settings").addEventListener('click', () => {
        select_general_settings_button(document.getElementById("mac_general_settings"), document.getElementById("main_body_mac_settings"));
    })
    document.getElementById("profile_btn_general_settings").addEventListener('click', () => {
        window.electron.general_image_change();
    })
    document.getElementById("general_settings_randomize").addEventListener('click', () => {
        document.getElementById("change_bot_name_general").value = generateName();
        document.getElementById("name_save_button_general").style.display = "block";
    })
    document.getElementById("change_bot_name_general").addEventListener('input', function (evt) {
        document.getElementById("name_save_button_general").style.display = "block";
    })
    document.getElementById("name_save_button_general").addEventListener('click', () => {
        window.electron.change_name(document.getElementById("change_bot_name_general").value);
        document.getElementById("name_save_button_general").style.display = "none";
    })
    function select_general_settings_button(selected_element, selected_body) {
        var column_buttons = document.querySelectorAll('div.side_column button');
        for (i = 0; i < column_buttons.length; i++) { column_buttons[i].style.backgroundColor = "#ffffff"; column_buttons[i].style.color = "#000000" }
        selected_element.style.backgroundColor = "#3d3d3d"; selected_element.style.color = "#ffffff";
        var main_body = document.querySelectorAll('div.main_body_home_settings div');
        for (i = 0; i < main_body.length; i++) { main_body[i].style.display = "none"; }
        selected_body.style.display = "block";
    }
    //#endregion

    //#region General
    function show_confirmation(title, message, callback) {
        document.getElementById("show_confirmation_wrapper").style.display = "block";
        document.getElementById("show_confirmation_title").innerHTML = title;
        document.getElementById("show_confirmation_message").innerHTML = message;
        document.getElementById("show_confirmation_yes").addEventListener('click', () => { show_confirmation_event_caller(callback) })
        document.getElementById("show_confirmation_no").addEventListener('click', () => {
            document.getElementById("show_confirmation_wrapper").style.display = "none";
        })
    }

    function show_confirmation_event_caller(callback) {
        document.getElementById("show_confirmation_wrapper").style.display = "none";
        callback();
    }
    //#endregion

    //#region Theme
    document.getElementById("next_page_theme").addEventListener('click', () => {
        document.getElementById("side_plugin").click();
    })
    document.getElementById("web_theme").addEventListener('click', () => {
        theme_platform_select(document.getElementById("web_theme"), document.getElementById("web_theme_slideshow"), "web");
    })
    document.getElementById("react_theme").addEventListener('click', () => {
        theme_platform_select(document.getElementById("react_theme"), document.getElementById("react_theme_slideshow"), "react");
    })
    document.getElementById("linux_theme").addEventListener('click', () => {
        theme_platform_select(document.getElementById("linux_theme"), document.getElementById("linux_theme_slideshow"), "linux");
    })
    document.getElementById("windows_theme").addEventListener('click', () => {
        theme_platform_select(document.getElementById("windows_theme"), document.getElementById("windows_theme_slideshow"), "windows");
    })
    document.getElementById("mac_theme").addEventListener('click', () => {
        theme_platform_select(document.getElementById("mac_theme"), document.getElementById("mac_theme_slideshow"), "mac");
    })
    ////
    document.getElementById("full_web_theme").addEventListener('click', () => { theme_selected(document.getElementById("full_web_theme"), "web") })
    document.getElementById("popup_web_theme").addEventListener('click', () => { theme_selected(document.getElementById("popup_web_theme"), "web") })
    document.getElementById("custom_web_theme").addEventListener('click', () => { theme_selected(document.getElementById("custom_web_theme"), "web") })
    /////
    document.getElementById("full_react_theme").addEventListener('click', () => { theme_selected(document.getElementById("full_react_theme"), "react") })
    document.getElementById("popup_react_theme").addEventListener('click', () => { theme_selected(document.getElementById("popup_react_theme"), "react") })
    document.getElementById("custom_react_theme").addEventListener('click', () => { theme_selected(document.getElementById("custom_react_theme"), "react") })
    ////
    document.getElementById("full_linux_theme").addEventListener('click', () => { theme_selected(document.getElementById("full_linux_theme"), "linux") })
    document.getElementById("popup_linux_theme").addEventListener('click', () => { theme_selected(document.getElementById("popup_linux_theme"), "linux") })
    document.getElementById("custom_linux_theme").addEventListener('click', () => { theme_selected(document.getElementById("custom_linux_theme"), "linux") })
    ////
    document.getElementById("full_windows_theme").addEventListener('click', () => { theme_selected(document.getElementById("full_windows_theme"), "windows") })
    document.getElementById("popup_windows_theme").addEventListener('click', () => { theme_selected(document.getElementById("popup_windows_theme"), "windows") })
    document.getElementById("custom_windows_theme").addEventListener('click', () => { theme_selected(document.getElementById("custom_windows_theme"), "windows") })
    ////
    document.getElementById("full_mac_theme").addEventListener('click', () => { theme_selected(document.getElementById("full_mac_theme"), "mac") })
    document.getElementById("popup_mac_theme").addEventListener('click', () => { theme_selected(document.getElementById("popup_mac_theme"), "mac") })
    document.getElementById("custom_mac_theme").addEventListener('click', () => { theme_selected(document.getElementById("custom_mac_theme"), "mac") })
    function theme_selected(element, name) {
        document.getElementById("slideshow_theme_preview_img").style.display = "block";
        document.getElementById("slideshow_theme_preview_img").src = "./img/theme/" + element.id + ".jpg";
        window.electron.set_theme(element.id, name);
    }
    function theme_platform_select(selected_element_tab, slideshow_selector, name_element) {
        document.getElementById("slideshow_theme_preview").style.display = "block";
        document.getElementById("slideshow_theme_select").style.display = "block";
        var theme_platform_buttons = document.querySelectorAll('div.theme_switch_tab button');
        for (i = 0; i < theme_platform_buttons.length; i++) { theme_platform_buttons[i].style.backgroundColor = "#ffffff"; theme_platform_buttons[i].style.color = "#000000" }
        selected_element_tab.style.backgroundColor = "#3d3d3d"; selected_element_tab.style.color = "#ffffff";
        var theme_select_button = document.querySelectorAll('div.slideshow_theme_select div');
        for (i = 0; i < theme_select_button.length; i++) { theme_select_button[i].style.display = "none"; }
        slideshow_selector.style.display = "block";
        window.electron.update_theme_button(name_element);
    }
    //#endregion

    //#region Plugin
    window.electron.load_plugins_database(); //Load all plugins database
    window.electron.load_plugins(); //Load all plugins
    document.getElementById("search_plugin_input").addEventListener('input', () => {
        var plugins = document.querySelectorAll('div.plugins_inner_body');
        for (i = 0; i < plugins.length; i++) {
            if (plugins[i].innerHTML.toLowerCase().includes(document.getElementById("search_plugin_input").value.toLowerCase())) { plugins[i].style.display = "inline-block" } else { plugins[i].style.display = "none" }
            plugins[i].parentElement.style.display = "none";
            var sub_divs = plugins[i].parentElement.querySelectorAll('div');
            for (j = 0; j < sub_divs.length; j++) {
                var style = $(sub_divs[j]).css('display');
                if (style === "inline-block") { plugins[i].parentElement.style.display = "block" }
            }
        }
    })
    document.getElementById("next_page_plugin").addEventListener('click', () => {
        document.getElementById("side_teach").click();
    })
    //#region Library
    window.electron.load_libraries_database();
    document.getElementById("manage_libraries_plugin").addEventListener('click', () => {
        document.getElementById("libraries_wrapper").style.display = "block";
        window.electron.load_libraries();
    })
    document.getElementById("libraries_close").addEventListener('click', () => {
        document.getElementById("libraries_wrapper").style.display = "none";
    })

    /* document.getElementById("libraries_wrapper").addEventListener('click', () => {
         document.getElementById("libraries_wrapper").style.display = "none";
     })*/

    document.getElementById("search_library_input").addEventListener('input', () => {
        if (document.getElementById("search_library_input").value == "") { return; }
        var libraries = document.querySelectorAll('div.libraries_body div');
        for (i = 0; i < libraries.length; i++) {
            if (!libraries[i].innerHTML.toLowerCase().includes(document.getElementById("search_library_input").value.toLowerCase())) {
                libraries[i].style.display = "none";
            } else { libraries[i].style.display = "block"; }
        }
    })
    //#endregion

    //#endregion

    //#region Teach
    window.electron.load_teach();
    var teach_already_creating = 0;

    document.getElementById("search_teach").addEventListener('input', () => {
        var input = document.getElementById("search_teach_input").value;
        var elem = document.getElementById("teach_command_body").querySelectorAll('div.intent_name');
        var groups = document.querySelectorAll('div.teach_groups');

        //Hide all group of intents
        for (i = 0; i < groups.length; i++) {
            groups[i].style.display = "none";
        }

        //Find the searched elements and show them
        for (i = 0; i < elem.length; i++) {
            if (elem[i].innerHTML.toLowerCase().includes(input.toLowerCase())) {
                elem[i].parentElement.parentElement.style.display = "block";
                elem[i].closest('div.teach_groups').style.display = "block";
            } else {
                elem[i].parentElement.parentElement.style.display = "none";
            }
        }

    })

    document.getElementById("create_intent_save").addEventListener('click', () => {
        var intent_name = document.getElementById("create_intent_name").value;
        var temp_utterances = document.querySelector('#create_intent_utterances').querySelector('.intent_container_body').querySelectorAll('div');
        var utterances = [];
        for (i = 0; i < temp_utterances.length; i++) {
            if (temp_utterances[i].querySelector('input').value != "") {
                utterances.push(temp_utterances[i].querySelector('input').value);
            }
        }
        var temp_answers = document.querySelector('#create_intent_answers').querySelector('.intent_container_body').querySelectorAll('div');
        var answers = [];
        for (i = 0; i < temp_answers.length; i++) {
            if (temp_answers[i].querySelector('input').value != "") {
                answers.push(temp_answers[i].querySelector('input').value);
            }
        }
        var group_name = document.getElementById("create_intent_wrapper").getAttribute("data-group_name");
        if (intent_name == "" || utterances.length == 0 || answers.length == 0) {
            window.electron.show_error_message("Values can't be blank.");
            return;
        }
        window.electron.create_intent(intent_name, utterances, answers, group_name);
    })

    document.getElementById("create_intent_close").addEventListener('click', () => {
        clear_intent_values();
    })

    function clear_intent_values() {
        document.getElementById("create_intent_wrapper").style.display = 'none';
        document.getElementById("create_intent_name").value = "";
        document.querySelector('#create_intent_utterances').querySelector(".intent_container_body").innerHTML = "";
        document.querySelector('#create_intent_answers').querySelector(".intent_container_body").innerHTML = "";
        document.querySelector('#create_intent_utterances').querySelector(".intent_container_body").insertAdjacentHTML('afterbegin', '<div><input class="add_intent_utterances_boxes" /><image src="./img/delete.png" class="answer_utterance_remove_button"></image></div>')
        document.querySelector('#create_intent_utterances').querySelector(".intent_container_body").insertAdjacentHTML('afterbegin', '<div><input class="add_intent_utterances_boxes" /><image src="./img/delete.png" class="answer_utterance_remove_button"></image></div>')
        document.querySelector('#create_intent_answers').querySelector(".intent_container_body").insertAdjacentHTML('afterbegin', '<div><input class="add_intent_utterances_boxes" /><image src="./img/delete.png" class="answer_utterance_remove_button"></image></div>')
        document.querySelector('#create_intent_answers').querySelector(".intent_container_body").insertAdjacentHTML('afterbegin', '<div><input class="add_intent_utterances_boxes" /><image src="./img/delete.png" class="answer_utterance_remove_button"></image></div>')
    }

    document.getElementById("teach_create_group_default").addEventListener('click', () => {
        if (teach_already_creating == 1) { alert("Cannot create"); return; }
        teach_already_creating = 1;
        document.getElementById("teach_command_body").insertAdjacentHTML('afterbegin', '<div class="teach_create_group"><input placeholder="Group Name" class="create_group_input"><button id="create_group_button_default" class="create_confirm"><img src="./img/tick.png"></button></div>');
        document.getElementById("create_group_button_default").addEventListener('click', () => {
            teach_already_creating = 0;
            document.getElementById("create_group_button_default").parentElement.style.display = 'none';
            var user_value = document.getElementById("create_group_button_default").parentElement.querySelector("input").value;
            if (user_value.replace(/\s/g, "") != "") {
                window.electron.default_group_created(user_value);
            }
        })
    })

    document.getElementById("edit_intent_close").addEventListener('click', () => {
        document.getElementById("edit_intent_wrapper").style.display = "none";
        clear_edit_intent_values();
    })

    function clear_edit_intent_values() {
        document.getElementById("edit_intent_name").value = "";
        document.querySelector('#edit_intent_utterances').querySelector(".intent_container_body").innerHTML = "";
        document.querySelector('#edit_intent_answers').querySelector(".intent_container_body").innerHTML = "";
    }

    document.getElementById("edit_group_close").addEventListener('click', () => {
        document.getElementById("edit_group_name").value = "";
        document.getElementById("edit_group_wrapper").style.display = "none";
    })

    document.getElementById("edit_group_save").addEventListener('click', () => {
        var user_input = document.getElementById("edit_group_name").value;
        var group_path = document.getElementById("edit_group_wrapper").getAttribute("data-group_path");
        if (user_input.replace(/\s/g, "") != "") {
            window.electron.update_group_name(user_input, group_path);
            document.getElementById("edit_group_name").value = "";
            document.getElementById("edit_group_wrapper").style.display = "none";
        }
    })

    document.getElementById("edit_intent_save").addEventListener('click', () => {
        var intent_name = document.getElementById("edit_intent_name").value;
        var temp_utterances = document.querySelector('#edit_intent_utterances').querySelector('.intent_container_body').querySelectorAll('div');
        var utterances = [];
        for (i = 0; i < temp_utterances.length; i++) {
            if (temp_utterances[i].querySelector('input').value != "") {
                utterances.push(temp_utterances[i].querySelector('input').value);
            }
        }
        var temp_answers = document.querySelector('#edit_intent_answers').querySelector('.intent_container_body').querySelectorAll('div');
        var answers = [];
        for (i = 0; i < temp_answers.length; i++) {
            if (temp_answers[i].querySelector('input').value != "") {
                answers.push(temp_answers[i].querySelector('input').value);
            }
        }
        var group_path = document.getElementById("edit_intent_wrapper").getAttribute("data-group_path");
        var prototype = document.getElementById("edit_intent_wrapper").getAttribute("data-prototype");
        if (intent_name == "" || utterances.length == 0 || answers.length == 0) {
            window.electron.show_error_message("Values can't be blank.");
            return;
        }
        window.electron.edit_intent(intent_name, utterances, answers, prototype, group_path);
        clear_edit_intent_values();
    })

    document.getElementById("teach_create_intent_default").addEventListener('click', () => {
        if (teach_already_creating == 1) { alert("Cannot create"); return; }
        teach_already_creating = 0;
        document.getElementById("create_intent_wrapper").style.display = 'block';
        document.getElementById("create_intent_wrapper").setAttribute("data-group_name", null);
    })

    document.getElementById("teach_functions").addEventListener('click', () => {
        document.getElementById("teach_body_container").style.display = "none";
        document.getElementById("functions_body_container").style.display = "block";
    })

    document.getElementById("teach_prototypes").addEventListener('click', () => {
        window.electron.open_prototype(null, null);
    })

    document.getElementById("back_to_teach_functions").addEventListener('click', () => {
        document.getElementById("functions_body_container").style.display = "none";
        document.getElementById("teach_body_container").style.display = "block";
    })

    document.getElementById("next_page_teach").addEventListener('click', () => {
        document.getElementById("side_lab").click();
    })

    document.getElementById("create_add_intent_utterances").addEventListener('click', () => {
        document.querySelector("#create_intent_utterances").querySelector(".intent_container_body").insertAdjacentHTML('afterbegin', '<div><input class="add_intent_utterances_boxes"/><image src="./img/delete.png" class="answer_utterance_remove_button"></image></div>');
        intent_answers_utterances_event_listeners();
    })

    document.getElementById("create_add_intent_answers").addEventListener('click', () => {
        document.querySelector("#create_intent_answers").querySelector(".intent_container_body").insertAdjacentHTML('afterbegin', '<div><input class="add_intent_utterances_boxes"/><image src="./img/delete.png" class="answer_utterance_remove_button"></image></div>');
        intent_answers_utterances_event_listeners();
    })

    document.getElementById("edit_add_intent_utterances").addEventListener('click', () => {
        document.querySelector("#edit_intent_utterances").querySelector(".intent_container_body").insertAdjacentHTML('afterbegin', '<div><input class="add_intent_utterances_boxes"/><image src="./img/delete.png" class="answer_utterance_remove_button"></image></div>');
        intent_answers_utterances_event_listeners();
    })

    document.getElementById("edit_add_intent_answers").addEventListener('click', () => {
        document.querySelector("#edit_intent_answers").querySelector(".intent_container_body").insertAdjacentHTML('afterbegin', '<div><input class="add_intent_utterances_boxes"/><image src="./img/delete.png" class="answer_utterance_remove_button"></image></div>');
        intent_answers_utterances_event_listeners();
    })

    // Function to add event listeners to Remove answers and utterances button
    function intent_answers_utterances_event_listeners() {
        var remove_au_button = document.getElementsByClassName("answer_utterance_remove_button");
        for (remove_au_loop = 0; remove_au_loop < remove_au_button.length; remove_au_loop++) {
            remove_au_button[remove_au_loop].addEventListener('click', (event) => {
                // Check the number of child elements. If its lesser or equal to 2 dont delete.
                if (event.target.getAttribute("data-event_added") != "1") {
                    event.target.setAttribute("data-event_added", "1");
                    event.target.parentElement.parentElement.querySelectorAll("div").length <= 1 ? window.electron.show_error_message("Cannot remove.") : event.target.parentElement.remove();
                }
            })
        }
    }

    // Default intent_answers_utterances_event_listeners
    intent_answers_utterances_event_listeners();

    //#endregion

    //#region Functions
    document.getElementById("functions_close").addEventListener('click', () => {
        document.getElementById("functions_wrapper").style.display = "none";
    })

    /*document.getElementById("functions_wrapper").addEventListener('click', () => {
        document.getElementById("functions_wrapper").style.display = "none";
    })*/

    document.getElementById("built_in_function").addEventListener('click', () => {
        clear_function_switch_theme();
        hide_all_function_body();
        show_all_functions("built_in_function_body");
        document.getElementById("search_functions_input").value = "";
        document.getElementById("function_switch_tab").setAttribute("data-selected", "built_in_function_body");
        document.getElementById("built_in_function").style.backgroundColor = "#3d3d3d";
        document.getElementById("built_in_function").style.color = "#ffffff";
        document.getElementById("built_in_function_body").style.display = 'block';
    })

    document.getElementById("plugin_function").addEventListener('click', () => {
        clear_function_switch_theme();
        hide_all_function_body();
        show_all_functions("plugin_function_body");
        document.getElementById("search_functions_input").value = "";
        document.getElementById("function_switch_tab").setAttribute("data-selected", "plugin_function_body");
        document.getElementById("plugin_function").style.backgroundColor = "#3d3d3d";
        document.getElementById("plugin_function").style.color = "#ffffff";
        document.getElementById("plugin_function_body").style.display = 'block';
    })

    /* document.getElementById("library_function").addEventListener('click', () => {
         clear_function_switch_theme();
         hide_all_function_body();
         show_all_functions("library_function_body");
         document.getElementById("search_functions_input").value = "";
         document.getElementById("function_switch_tab").setAttribute("data-selected", "library_function_body");
         document.getElementById("library_function").style.backgroundColor = "#3d3d3d";
         document.getElementById("library_function").style.color = "#ffffff";
         document.getElementById("library_function_body").style.display = 'block';
     })
     */
    document.getElementById("custom_function").addEventListener('click', () => {
        clear_function_switch_theme();
        hide_all_function_body();
        show_all_functions("custom_function_body");
        document.getElementById("search_functions_input").value = "";
        document.getElementById("function_switch_tab").setAttribute("data-selected", "custom_function_body");
        document.getElementById("custom_function").style.backgroundColor = "#3d3d3d";
        document.getElementById("custom_function").style.color = "#ffffff";
        document.getElementById("custom_function_body").style.display = 'block';
    })

    document.getElementById("functions_footer_button_delete").addEventListener('click', () => {
        var function_name = document.getElementById("functions_wrapper").getAttribute('data-function_name')
        show_confirmation("Warning", "Would you want to delete " + function_name + " permanently ?", delete_function)
    })

    document.getElementById("functions_footer_button_edit").addEventListener('click', () => {
        //Hide function wrapper.
        document.getElementById("functions_wrapper").style.display = "none";
        //Get values from function wrapper.
        var function_name = document.getElementById("functions_wrapper").getAttribute('data-function_name')
        var parameters = document.getElementById("functions_parameters").innerHTML;
        var _return = document.getElementById("functions_return").innerHTML;
        var description = document.getElementById("functions_description").innerHTML;
        var _async = document.getElementById("functions_async").innerHTML;
        //Set values in monoco wrapper.
        document.getElementById("monoco-function_name").value = function_name.substr(7);
        document.getElementById("monoco-function_description").value = description;
        document.getElementById("monoco-function_parameters").value = parameters;
        document.getElementById("monoco-function_returns").value = _return;
        if (_async.toLowerCase().includes("true")) {
            document.getElementById("monoco-function_async").selectedIndex = 1;
        } else {
            document.getElementById("monoco-function_async").selectedIndex = 0;
        }
        //Show monoco wrapper.
        document.getElementById("monoco_wrapper").style.display = "block";
    })

    function delete_function() {
        var function_name = document.getElementById("functions_wrapper").getAttribute('data-function_name')
        window.electron.remove_custom_function(function_name);
        document.getElementById("functions_wrapper").style.display = "none";
    }

    function hide_all_function_body() {
        document.getElementById("built_in_function_body").style.display = 'none';
        document.getElementById("plugin_function_body").style.display = 'none';
        //document.getElementById("library_function_body").style.display = 'none';
        document.getElementById("custom_function_body").style.display = 'none';
    }

    function clear_function_switch_theme() {
        document.getElementById("built_in_function").style.backgroundColor = "#ffffff";
        document.getElementById("plugin_function").style.backgroundColor = "#ffffff";
        //document.getElementById("library_function").style.backgroundColor = "#ffffff";
        document.getElementById("custom_function").style.backgroundColor = "#ffffff";

        document.getElementById("built_in_function").style.color = "#000000";
        document.getElementById("plugin_function").style.color = "#000000";
        //document.getElementById("library_function").style.color = "#000000";
        document.getElementById("custom_function").style.color = "#000000";
    }

    document.getElementById("search_functions_input").addEventListener('input', () => {
        var elem_id = document.getElementById("function_switch_tab").getAttribute("data-selected");
        var user_input = document.getElementById("search_functions_input").value;
        var functions_button = document.getElementById(elem_id).querySelectorAll(".functions_button");
        show_all_functions(elem_id);
        try {
            for (i = 0; i < functions_button.length; i++) {
                if (!functions_button[i].innerHTML.toLowerCase().includes(user_input.toLowerCase())) {
                    functions_button[i].style.display = "none";
                }
            }
        } catch (e) { }
    })

    function show_all_functions(elem_id) {
        var elements = document.getElementById(elem_id).querySelectorAll(".functions_button");
        for (i = 0; i < elements.length; i++) {
            try {
                elements[i].style.display = "inline-block";
            } catch (e) { }
        }
    }

    document.getElementById("built_in_function").click();
    window.electron.load_builtin_functions(); //Load prebuilt functions from ./json/builtin-functions.json.
    window.electron.load_custom_functions(); //Load from save file.
    //#endregion

    //#region Monoco Editor
    var monoco_editor;
    document.getElementById("teach_create_function_custom").addEventListener('click', () => {
        document.getElementById("functions_wrapper").removeAttribute('data-code');
        document.getElementById("monoco_wrapper").style.display = 'block';
        document.getElementById("monoco-editor_update").style.display = "none";
        document.getElementById("monoco-editor_save").style.display = "block";
    })

    document.getElementById("monoco_close").addEventListener('click', () => {
        document.getElementById("monoco_wrapper").style.display = 'none';
        document.getElementById("monoco-editor_container").innerHTML = '';
        document.getElementById("monoco-editor_code").style.display = 'none';
        document.getElementById("monoco-function_details").style.display = 'block';
        monoco_editor_clear_values();
        monoco_editor = null;
    })

    document.getElementById("monoco-editor_next").addEventListener('click', () => {
        if (document.getElementById("monoco-function_name").value == "" || null || undefined) { window.electron.show_error_message("Function name can't be blank."); return; }
        if (document.getElementById("monoco-function_description").value == "" || null || undefined) { window.electron.show_error_message("Description can't be blank."); return; }
        if (document.getElementById("monoco-function_parameters").value == "" || null || undefined) { window.electron.show_error_message("Parameters can't be blank."); return; }
        if (document.getElementById("monoco-function_returns").value == "" || null || undefined) { window.electron.show_error_message("Returns can't be blank."); return; }
        document.getElementById("monoco-function_details").style.display = 'none';
        document.getElementById("monoco-editor_code").style.display = 'block';
        if (monoco_editor == null) {
            require.config({ paths: { vs: './node_modules/monaco-editor/min/vs' } }); //Monoco Initialization
            require(['vs/editor/editor.main'], function () {
                var code_value = 'function your_function_name() {\n \tconsole.log("Hello world!"); \n}'
                if (document.getElementById("functions_wrapper").hasAttribute("data-code")) {
                    code_value = document.getElementById("functions_wrapper").getAttribute('data-code');
                    code_value = window.atob(code_value);
                }
                monoco_editor = monaco.editor.create(document.getElementById('monoco-editor_container'), {
                    value: code_value,
                    language: 'javascript'
                });
            });
        }
    })

    document.getElementById("monoco-editor_back").addEventListener('click', () => {
        document.getElementById("monoco-editor_code").style.display = 'none';
        document.getElementById("monoco-function_details").style.display = 'block';
    })

    document.getElementById("monoco-editor_save").addEventListener('click', () => {
        var editor_value = monoco_editor.getValue();
        var function_name = document.getElementById("monoco-function_name").value;
        var function_description = document.getElementById("monoco-function_description").value;
        var function_parameters = document.getElementById("monoco-function_parameters").value;
        var function_returns = document.getElementById("monoco-function_returns").value;
        var function_async = document.getElementById("monoco-function_async").value;
        var encoded_editor_value = window.btoa(editor_value);
        window.electron.create_custom_function("custom_" + function_name, function_async, function_returns, function_parameters, function_description, encoded_editor_value);
        document.getElementById("monoco_wrapper").style.display = 'none';
        document.getElementById("monoco-editor_container").innerHTML = '';
        document.getElementById("monoco-editor_code").style.display = 'none';
        document.getElementById("monoco-function_details").style.display = 'block';
        monoco_editor = null;
        monoco_editor_clear_values();
    })

    document.getElementById("monoco-editor_update").addEventListener('click', () => {
        var editor_value = monoco_editor.getValue();
        var old_function_name = document.getElementById("functions_wrapper").getAttribute('data-function_name');
        var function_name = document.getElementById("monoco-function_name").value;
        var function_description = document.getElementById("monoco-function_description").value;
        var function_parameters = document.getElementById("monoco-function_parameters").value;
        var function_returns = document.getElementById("monoco-function_returns").value;
        var function_async = document.getElementById("monoco-function_async").value;
        var encoded_editor_value = window.btoa(editor_value);
        console.log(old_function_name + function_name + function_async + function_returns + function_parameters + function_description)
        window.electron.update_custom_function(old_function_name, "custom_" + function_name, function_async, function_returns, function_parameters, function_description, encoded_editor_value);
        document.getElementById("monoco_wrapper").style.display = 'none';
        document.getElementById("monoco-editor_container").innerHTML = '';
        document.getElementById("monoco-editor_code").style.display = 'none';
        document.getElementById("monoco-function_details").style.display = 'block';
        monoco_editor = null;
        monoco_editor_clear_values();
    })

    function monoco_editor_clear_values() {
        document.getElementById("monoco-function_name").value = "";
        document.getElementById("monoco-function_description").value = "";
        document.getElementById("monoco-function_parameters").value = "";
        document.getElementById("monoco-function_returns").value = "";
        document.getElementById("monoco-function_async").selectedIndex = 0;
    }

    //#endregion

    document.getElementById("side_teach").click();

})

function generateName() {
    var name1 = ["abandoned", "able", "absolute", "adorable", "adventurous", "academic", "acceptable", "acclaimed", "accomplished", "accurate", "aching", "acidic", "acrobatic", "active", "actual", "adept", "admirable", "admired", "adolescent", "adorable", "adored", "advanced", "afraid", "affectionate", "aged", "aggravating", "aggressive", "agile", "agitated", "agonizing", "agreeable", "ajar", "alarmed", "alarming", "alert", "alienated", "alive", "all", "altruistic", "amazing", "ambitious", "ample", "amused", "amusing", "anchored", "ancient", "angelic", "angry", "anguished", "animated", "annual", "another", "antique", "anxious", "any", "apprehensive", "appropriate", "apt", "arctic", "arid", "aromatic", "artistic", "ashamed", "assured", "astonishing", "athletic", "attached", "attentive", "attractive", "austere", "authentic", "authorized", "automatic", "avaricious", "average", "aware", "awesome", "awful", "awkward", "babyish", "bad", "back", "baggy", "bare", "barren", "basic", "beautiful", "belated", "beloved", "beneficial", "better", "best", "bewitched", "big", "big-hearted", "biodegradable", "bite-sized", "bitter", "black", "black-and-white", "bland", "blank", "blaring", "bleak", "blind", "blissful", "blond", "blue", "blushing", "bogus", "boiling", "bold", "bony", "boring", "bossy", "both", "bouncy", "bountiful", "bowed", "brave", "breakable", "brief", "bright", "brilliant", "brisk", "broken", "bronze", "brown", "bruised", "bubbly", "bulky", "bumpy", "buoyant", "burdensome", "burly", "bustling", "busy", "buttery", "buzzing", "calculating", "calm", "candid", "canine", "capital", "carefree", "careful", "careless", "caring", "cautious", "cavernous", "celebrated", "charming", "cheap", "cheerful", "cheery", "chief", "chilly", "chubby", "circular", "classic", "clean", "clear", "clear-cut", "clever", "close", "closed", "cloudy", "clueless", "clumsy", "cluttered", "coarse", "cold", "colorful", "colorless", "colossal", "comfortable", "common", "compassionate", "competent", "complete", "complex", "complicated", "composed", "concerned", "concrete", "confused", "conscious", "considerate", "constant", "content", "conventional", "cooked", "cool", "cooperative", "coordinated", "corny", "corrupt", "costly", "courageous", "courteous", "crafty", "crazy", "creamy", "creative", "creepy", "criminal", "crisp", "critical", "crooked", "crowded", "cruel", "crushing", "cuddly", "cultivated", "cultured", "cumbersome", "curly", "curvy", "cute", "cylindrical", "damaged", "damp", "dangerous", "dapper", "daring", "darling", "dark", "dazzling", "dead", "deadly", "deafening", "dear", "dearest", "decent", "decimal", "decisive", "deep", "defenseless", "defensive", "defiant", "deficient", "definite", "definitive", "delayed", "delectable", "delicious", "delightful", "delirious", "demanding", "dense", "dental", "dependable", "dependent", "descriptive", "deserted", "detailed", "determined", "devoted", "different", "difficult", "digital", "diligent", "dim", "dimpled", "dimwitted", "direct", "disastrous", "discrete", "disfigured", "disgusting", "disloyal", "dismal", "distant", "downright", "dreary", "dirty", "disguised", "dishonest", "dismal", "distant", "distinct", "distorted", "dizzy", "dopey", "doting", "double", "downright", "drab", "drafty", "dramatic", "dreary", "droopy", "dry", "dual", "dull", "dutiful", "each", "eager", "earnest", "early", "easy", "easy-going", "ecstatic", "edible", "educated", "elaborate", "elastic", "elated", "elderly", "electric", "elegant", "elementary", "elliptical", "embarrassed", "embellished", "eminent", "emotional", "empty", "enchanted", "enchanting", "energetic", "enlightened", "enormous", "enraged", "entire", "envious", "equal", "equatorial", "essential", "esteemed", "ethical", "euphoric", "even", "evergreen", "everlasting", "every", "evil", "exalted", "excellent", "exemplary", "exhausted", "excitable", "excited", "exciting", "exotic", "expensive", "experienced", "expert", "extraneous", "extroverted", "extra-large", "extra-small", "fabulous", "failing", "faint", "fair", "faithful", "fake", "false", "familiar", "famous", "fancy", "fantastic", "far", "faraway", "far-flung", "far-off", "fast", "fat", "fatal", "fatherly", "favorable", "favorite", "fearful", "fearless", "feisty", "feline", "female", "feminine", "few", "fickle", "filthy", "fine", "finished", "firm", "first", "firsthand", "fitting", "fixed", "flaky", "flamboyant", "flashy", "flat", "flawed", "flawless", "flickering", "flimsy", "flippant", "flowery", "fluffy", "fluid", "flustered", "focused", "fond", "foolhardy", "foolish", "forceful", "forked", "formal", "forsaken", "forthright", "fortunate", "fragrant", "frail", "frank", "frayed", "free", "French", "fresh", "frequent", "friendly", "frightened", "frightening", "frigid", "frilly", "frizzy", "frivolous", "front", "frosty", "frozen", "frugal", "fruitful", "full", "fumbling", "functional", "funny", "fussy", "fuzzy", "gargantuan", "gaseous", "general", "generous", "gentle", "genuine", "giant", "giddy", "gigantic", "gifted", "giving", "glamorous", "glaring", "glass", "gleaming", "gleeful", "glistening", "glittering", "gloomy", "glorious", "glossy", "glum", "golden", "good", "good-natured", "gorgeous", "graceful", "gracious", "grand", "grandiose", "granular", "grateful", "grave", "gray", "great", "greedy", "green", "gregarious", "grim", "grimy", "gripping", "grizzled", "gross", "grotesque", "grouchy", "grounded", "growing", "growling", "grown", "grubby", "gruesome", "grumpy", "guilty", "gullible", "gummy", "hairy", "half", "handmade", "handsome", "handy", "happy", "happy-go-lucky", "hard", "hard-to-find", "harmful", "harmless", "harmonious", "harsh", "hasty", "hateful", "haunting", "healthy", "heartfelt", "hearty", "heavenly", "heavy", "hefty", "helpful", "helpless", "hidden", "hideous", "high", "high-level", "hilarious", "hoarse", "hollow", "homely", "honest", "honorable", "honored", "hopeful", "horrible", "hospitable", "hot", "huge", "humble", "humiliating", "humming", "humongous", "hungry", "hurtful", "husky", "icky", "icy", "ideal", "idealistic", "identical", "idle", "idiotic", "idolized", "ignorant", "ill", "illegal", "ill-fated", "ill-informed", "illiterate", "illustrious", "imaginary", "imaginative", "immaculate", "immaterial", "immediate", "immense", "impassioned", "impeccable", "impartial", "imperfect", "imperturbable", "impish", "impolite", "important", "impossible", "impractical", "impressionable", "impressive", "improbable", "impure", "inborn", "incomparable", "incompatible", "incomplete", "inconsequential", "incredible", "indelible", "inexperienced", "indolent", "infamous", "infantile", "infatuated", "inferior", "infinite", "informal", "innocent", "insecure", "insidious", "insignificant", "insistent", "instructive", "insubstantial", "intelligent", "intent", "intentional", "interesting", "internal", "international", "intrepid", "ironclad", "irresponsible", "irritating", "itchy", "jaded", "jagged", "jam-packed", "jaunty", "jealous", "jittery", "joint", "jolly", "jovial", "joyful", "joyous", "jubilant", "judicious", "juicy", "jumbo", "junior", "jumpy", "juvenile", "kaleidoscopic", "keen", "key", "kind", "kindhearted", "kindly", "klutzy", "knobby", "knotty", "knowledgeable", "knowing", "known", "kooky", "kosher", "lame", "lanky", "large", "last", "lasting", "late", "lavish", "lawful", "lazy", "leading", "lean", "leafy", "left", "legal", "legitimate", "light", "lighthearted", "likable", "likely", "limited", "limp", "limping", "linear", "lined", "liquid", "little", "live", "lively", "livid", "loathsome", "lone", "lonely", "long", "long-term", "loose", "lopsided", "lost", "loud", "lovable", "lovely", "loving", "low", "loyal", "lucky", "lumbering", "luminous", "lumpy", "lustrous", "luxurious", "mad", "made-up", "magnificent", "majestic", "major", "male", "mammoth", "married", "marvelous", "masculine", "massive", "mature", "meager", "mealy", "mean", "measly", "meaty", "medical", "mediocre", "medium", "meek", "mellow", "melodic", "memorable", "menacing", "merry", "messy", "metallic", "mild", "milky", "mindless", "miniature", "minor", "minty", "miserable", "miserly", "misguided", "misty", "mixed", "modern", "modest", "moist", "monstrous", "monthly", "monumental", "moral", "mortified", "motherly", "motionless", "mountainous", "muddy", "muffled", "multicolored", "mundane", "murky", "mushy", "musty", "muted", "mysterious", "naive", "narrow", "nasty", "natural", "naughty", "nautical", "near", "neat", "necessary", "needy", "negative", "neglected", "negligible", "neighboring", "nervous", "new", "next", "nice", "nifty", "nimble", "nippy", "nocturnal", "noisy", "nonstop", "normal", "notable", "noted", "noteworthy", "novel", "noxious", "numb", "nutritious", "nutty", "obedient", "obese", "oblong", "oily", "oblong", "obvious", "occasional", "odd", "oddball", "offbeat", "offensive", "official", "old", "old-fashioned", "only", "open", "optimal", "optimistic", "opulent", "orange", "orderly", "organic", "ornate", "ornery", "ordinary", "original", "other", "our", "outlying", "outgoing", "outlandish", "outrageous", "outstanding", "oval", "overcooked", "overdue", "overjoyed", "overlooked", "palatable", "pale", "paltry", "parallel", "parched", "partial", "passionate", "past", "pastel", "peaceful", "peppery", "perfect", "perfumed", "periodic", "perky", "personal", "pertinent", "pesky", "pessimistic", "petty", "phony", "physical", "piercing", "pink", "pitiful", "plain", "plaintive", "plastic", "playful", "pleasant", "pleased", "pleasing", "plump", "plush", "polished", "polite", "political", "pointed", "pointless", "poised", "poor", "popular", "portly", "posh", "positive", "possible", "potable", "powerful", "powerless", "practical", "precious", "present", "prestigious", "pretty", "precious", "previous", "pricey", "prickly", "primary", "prime", "pristine", "private", "prize", "probable", "productive", "profitable", "profuse", "proper", "proud", "prudent", "punctual", "pungent", "puny", "pure", "purple", "pushy", "putrid", "puzzled", "puzzling", "quaint", "qualified", "quarrelsome", "quarterly", "queasy", "querulous", "questionable", "quick", "quick-witted", "quiet", "quintessential", "quirky", "quixotic", "quizzical", "radiant", "ragged", "rapid", "rare", "rash", "raw", "recent", "reckless", "rectangular", "ready", "real", "realistic", "reasonable", "red", "reflecting", "regal", "regular", "reliable", "relieved", "remarkable", "remorseful", "remote", "repentant", "required", "respectful", "responsible", "repulsive", "revolving", "rewarding", "rich", "rigid", "right", "ringed", "ripe", "roasted", "robust", "rosy", "rotating", "rotten", "rough", "round", "rowdy", "royal", "rubbery", "rundown", "ruddy", "rude", "runny", "rural", "rusty", "sad", "safe", "salty", "same", "sandy", "sane", "sarcastic", "sardonic", "satisfied", "scaly", "scarce", "scared", "scary", "scented", "scholarly", "scientific", "scornful", "scratchy", "scrawny", "second", "secondary", "second-hand", "secret", "self-assured", "self-reliant", "selfish", "sentimental", "separate", "serene", "serious", "serpentine", "several", "severe", "shabby", "shadowy", "shady", "shallow", "shameful", "shameless", "sharp", "shimmering", "shiny", "shocked", "shocking", "shoddy", "short", "short-term", "showy", "shrill", "shy", "sick", "silent", "silky", "silly", "silver", "similar", "simple", "simplistic", "sinful", "single", "sizzling", "skeletal", "skinny", "sleepy", "slight", "slim", "slimy", "slippery", "slow", "slushy", "small", "smart", "smoggy", "smooth", "smug", "snappy", "snarling", "sneaky", "sniveling", "snoopy", "sociable", "soft", "soggy", "solid", "somber", "some", "spherical", "sophisticated", "sore", "sorrowful", "soulful", "soupy", "sour", "Spanish", "sparkling", "sparse", "specific", "spectacular", "speedy", "spicy", "spiffy", "spirited", "spiteful", "splendid", "spotless", "spotted", "spry", "square", "squeaky", "squiggly", "stable", "staid", "stained", "stale", "standard", "starchy", "stark", "starry", "steep", "sticky", "stiff", "stimulating", "stingy", "stormy", "straight", "strange", "steel", "strict", "strident", "striking", "striped", "strong", "studious", "stunning", "stupendous", "stupid", "sturdy", "stylish", "subdued", "submissive", "substantial", "subtle", "suburban", "sudden", "sugary", "sunny", "super", "superb", "superficial", "superior", "supportive", "sure-footed", "surprised", "suspicious", "svelte", "sweaty", "sweet", "sweltering", "swift", "sympathetic", "tall", "talkative", "tame", "tan", "tangible", "tart", "tasty", "tattered", "taut", "tedious", "teeming", "tempting", "tender", "tense", "tepid", "terrible", "terrific", "testy", "thankful", "that", "these", "thick", "thin", "third", "thirsty", "this", "thorough", "thorny", "those", "thoughtful", "threadbare", "thrifty", "thunderous", "tidy", "tight", "timely", "tinted", "tiny", "tired", "torn", "total", "tough", "traumatic", "treasured", "tremendous", "tragic", "trained", "tremendous", "triangular", "tricky", "trifling", "trim", "trivial", "troubled", "true", "trusting", "trustworthy", "trusty", "truthful", "tubby", "turbulent", "twin", "ugly", "ultimate", "unacceptable", "unaware", "uncomfortable", "uncommon", "unconscious", "understated", "unequaled", "uneven", "unfinished", "unfit", "unfolded", "unfortunate", "unhappy", "unhealthy", "uniform", "unimportant", "unique", "united", "unkempt", "unknown", "unlawful", "unlined", "unlucky", "unnatural", "unpleasant", "unrealistic", "unripe", "unruly", "unselfish", "unsightly", "unsteady", "unsung", "untidy", "untimely", "untried", "untrue", "unused", "unusual", "unwelcome", "unwieldy", "unwilling", "unwitting", "unwritten", "upbeat", "upright", "upset", "urban", "usable", "used", "useful", "useless", "utilized", "utter", "vacant", "vague", "vain", "valid", "valuable", "vapid", "variable", "vast", "velvety", "venerated", "vengeful", "verifiable", "vibrant", "vicious", "victorious", "vigilant", "vigorous", "villainous", "violet", "violent", "virtual", "virtuous", "visible", "vital", "vivacious", "vivid", "voluminous", "wan", "warlike", "warm", "warmhearted", "warped", "wary", "wasteful", "watchful", "waterlogged", "watery", "wavy", "wealthy", "weak", "weary", "webbed", "wee", "weekly", "weepy", "weighty", "weird", "welcome", "well-documented", "well-groomed", "well-informed", "well-lit", "well-made", "well-off", "well-to-do", "well-worn", "wet", "which", "whimsical", "whirlwind", "whispered", "white", "whole", "whopping", "wicked", "wide", "wide-eyed", "wiggly", "wild", "willing", "wilted", "winding", "windy", "winged", "wiry", "wise", "witty", "wobbly", "woeful", "wonderful", "wooden", "woozy", "wordy", "worldly", "worn", "worried", "worrisome", "worse", "worst", "worthless", "worthwhile", "worthy", "wrathful", "wretched", "writhing", "wrong", "wry", "yawning", "yearly", "yellow", "yellowish", "young", "youthful", "yummy", "zany", "zealous", "zesty", "zigzag", "rocky"];

    var name2 = ["people", "history", "way", "art", "world", "information", "map", "family", "government", "health", "system", "computer", "meat", "year", "thanks", "music", "person", "reading", "method", "data", "food", "understanding", "theory", "law", "bird", "literature", "problem", "software", "control", "knowledge", "power", "ability", "economics", "love", "internet", "television", "science", "library", "nature", "fact", "product", "idea", "temperature", "investment", "area", "society", "activity", "story", "industry", "media", "thing", "oven", "community", "definition", "safety", "quality", "development", "language", "management", "player", "variety", "video", "week", "security", "country", "exam", "movie", "organization", "equipment", "physics", "analysis", "policy", "series", "thought", "basis", "boyfriend", "direction", "strategy", "technology", "army", "camera", "freedom", "paper", "environment", "child", "instance", "month", "truth", "marketing", "university", "writing", "article", "department", "difference", "goal", "news", "audience", "fishing", "growth", "income", "marriage", "user", "combination", "failure", "meaning", "medicine", "philosophy", "teacher", "communication", "night", "chemistry", "disease", "disk", "energy", "nation", "road", "role", "soup", "advertising", "location", "success", "addition", "apartment", "education", "math", "moment", "painting", "politics", "attention", "decision", "event", "property", "shopping", "student", "wood", "competition", "distribution", "entertainment", "office", "population", "president", "unit", "category", "cigarette", "context", "introduction", "opportunity", "performance", "driver", "flight", "length", "magazine", "newspaper", "relationship", "teaching", "cell", "dealer", "debate", "finding", "lake", "member", "message", "phone", "scene", "appearance", "association", "concept", "customer", "death", "discussion", "housing", "inflation", "insurance", "mood", "woman", "advice", "blood", "effort", "expression", "importance", "opinion", "payment", "reality", "responsibility", "situation", "skill", "statement", "wealth", "application", "city", "county", "depth", "estate", "foundation", "grandmother", "heart", "perspective", "photo", "recipe", "studio", "topic", "collection", "depression", "imagination", "passion", "percentage", "resource", "setting", "ad", "agency", "college", "connection", "criticism", "debt", "description", "memory", "patience", "secretary", "solution", "administration", "aspect", "attitude", "director", "personality", "psychology", "recommendation", "response", "selection", "storage", "version", "alcohol", "argument", "complaint", "contract", "emphasis", "highway", "loss", "membership", "possession", "preparation", "steak", "union", "agreement", "cancer", "currency", "employment", "engineering", "entry", "interaction", "limit", "mixture", "preference", "region", "republic", "seat", "tradition", "virus", "actor", "classroom", "delivery", "device", "difficulty", "drama", "election", "engine", "football", "guidance", "hotel", "match", "owner", "priority", "protection", "suggestion", "tension", "variation", "anxiety", "atmosphere", "awareness", "bread", "climate", "comparison", "confusion", "construction", "elevator", "emotion", "employee", "employer", "guest", "height", "leadership", "mall", "manager", "operation", "recording", "respect", "sample", "transportation", "boring", "charity", "cousin", "disaster", "editor", "efficiency", "excitement", "extent", "feedback", "guitar", "homework", "leader", "mom", "outcome", "permission", "presentation", "promotion", "reflection", "refrigerator", "resolution", "revenue", "session", "singer", "tennis", "basket", "bonus", "cabinet", "childhood", "church", "clothes", "coffee", "dinner", "drawing", "hair", "hearing", "initiative", "judgment", "lab", "measurement", "mode", "mud", "orange", "poetry", "police", "possibility", "procedure", "queen", "ratio", "relation", "restaurant", "satisfaction", "sector", "signature", "significance", "song", "tooth", "town", "vehicle", "volume", "wife", "accident", "airport", "appointment", "arrival", "assumption", "baseball", "chapter", "committee", "conversation", "database", "enthusiasm", "error", "explanation", "farmer", "gate", "girl", "hall", "historian", "hospital", "injury", "instruction", "maintenance", "manufacturer", "meal", "perception", "pie", "poem", "presence", "proposal", "reception", "replacement", "revolution", "river", "son", "speech", "tea", "village", "warning", "winner", "worker", "writer", "assistance", "breath", "buyer", "chest", "chocolate", "conclusion", "contribution", "cookie", "courage", "desk", "drawer", "establishment", "examination", "garbage", "grocery", "honey", "impression", "improvement", "independence", "insect", "inspection", "inspector", "king", "ladder", "menu", "penalty", "piano", "potato", "profession", "professor", "quantity", "reaction", "requirement", "salad", "sister", "supermarket", "tongue", "weakness", "wedding", "affair", "ambition", "analyst", "apple", "assignment", "assistant", "bathroom", "bedroom", "beer", "birthday", "celebration", "championship", "cheek", "client", "consequence", "departure", "diamond", "dirt", "ear", "fortune", "friendship", "funeral", "gene", "girlfriend", "hat", "indication", "intention", "lady", "midnight", "negotiation", "obligation", "passenger", "pizza", "platform", "poet", "pollution", "recognition", "reputation", "shirt", "speaker", "stranger", "surgery", "sympathy", "tale", "throat", "trainer", "uncle", "youth", "time", "work", "film", "water", "money", "example", "while", "business", "study", "game", "life", "form", "air", "day", "place", "number", "part", "field", "fish", "back", "process", "heat", "hand", "experience", "job", "book", "end", "point", "type", "home", "economy", "value", "body", "market", "guide", "interest", "state", "radio", "course", "company", "price", "size", "card", "list", "mind", "trade", "line", "care", "group", "risk", "word", "fat", "force", "key", "light", "training", "name", "school", "top", "amount", "level", "order", "practice", "research", "sense", "service", "piece", "web", "boss", "sport", "fun", "house", "page", "term", "test", "answer", "sound", "focus", "matter", "kind", "soil", "board", "oil", "picture", "access", "garden", "range", "rate", "reason", "future", "site", "demand", "exercise", "image", "case", "cause", "coast", "action", "age", "bad", "boat", "record", "result", "section", "building", "mouse", "cash", "class", "period", "plan", "store", "tax", "side", "subject", "space", "rule", "stock", "weather", "chance", "figure", "man", "model", "source", "beginning", "earth", "program", "chicken", "design", "feature", "head", "material", "purpose", "question", "rock", "salt", "act", "birth", "car", "dog", "object", "scale", "sun", "note", "profit", "rent", "speed", "style", "war", "bank", "craft", "half", "inside", "outside", "standard", "bus", "exchange", "eye", "fire", "position", "pressure", "stress", "advantage", "benefit", "box", "frame", "issue", "step", "cycle", "face", "item", "metal", "paint", "review", "room", "screen", "structure", "view", "account", "ball", "discipline", "medium", "share", "balance", "bit", "black", "bottom", "choice", "gift", "impact", "machine", "shape", "tool", "wind", "address", "average", "career", "culture", "morning", "pot", "sign", "table", "task", "condition", "contact", "credit", "egg", "hope", "ice", "network", "north", "square", "attempt", "date", "effect", "link", "post", "star", "voice", "capital", "challenge", "friend", "self", "shot", "brush", "couple", "exit", "front", "function", "lack", "living", "plant", "plastic", "spot", "summer", "taste", "theme", "track", "wing", "brain", "button", "click", "desire", "foot", "gas", "influence", "notice", "rain", "wall", "base", "damage", "distance", "feeling", "pair", "savings", "staff", "sugar", "target", "text", "animal", "author", "budget", "discount", "file", "ground", "lesson", "minute", "officer", "phase", "reference", "register", "sky", "stage", "stick", "title", "trouble", "bowl", "bridge", "campaign", "character", "club", "edge", "evidence", "fan", "letter", "lock", "maximum", "novel", "option", "pack", "park", "quarter", "skin", "sort", "weight", "baby", "background", "carry", "dish", "factor", "fruit", "glass", "joint", "master", "muscle", "red", "strength", "traffic", "trip", "vegetable", "appeal", "chart", "gear", "ideal", "kitchen", "land", "log", "mother", "net", "party", "principle", "relative", "sale", "season", "signal", "spirit", "street", "tree", "wave", "belt", "bench", "commission", "copy", "drop", "minimum", "path", "progress", "project", "sea", "south", "status", "stuff", "ticket", "tour", "angle", "blue", "breakfast", "confidence", "daughter", "degree", "doctor", "dot", "dream", "duty", "essay", "father", "fee", "finance", "hour", "juice", "luck", "milk", "mouth", "peace", "pipe", "stable", "storm", "substance", "team", "trick", "afternoon", "bat", "beach", "blank", "catch", "chain", "consideration", "cream", "crew", "detail", "gold", "interview", "kid", "mark", "mission", "pain", "pleasure", "score", "screw", "shop", "shower", "suit", "tone", "window", "agent", "band", "bath", "block", "bone", "calendar", "candidate", "cap", "coat", "contest", "corner", "court", "cup", "district", "door", "east", "finger", "garage", "guarantee", "hole", "hook", "implement", "layer", "lecture", "lie", "manner", "meeting", "nose", "parking", "partner", "profile", "rice", "routine", "schedule", "swimming", "telephone", "tip", "winter", "airline", "bag", "battle", "bed", "bill", "bother", "cake", "code", "curve", "designer", "dimension", "dress", "ease", "emergency", "evening", "extension", "farm", "fight", "gap", "grade", "holiday", "horror", "horse", "host", "husband", "loan", "mistake", "mountain", "nail", "noise", "occasion", "package", "patient", "pause", "phrase", "proof", "race", "relief", "sand", "sentence", "shoulder", "smoke", "stomach", "string", "tourist", "towel", "vacation", "west", "wheel", "wine", "arm", "aside", "associate", "bet", "blow", "border", "branch", "breast", "brother", "buddy", "bunch", "chip", "coach", "cross", "document", "draft", "dust", "expert", "floor", "god", "golf", "habit", "iron", "judge", "knife", "landscape", "league", "mail", "mess", "native", "opening", "parent", "pattern", "pin", "pool", "pound", "request", "salary", "shame", "shelter", "shoe", "silver", "tackle", "tank", "trust", "assist", "bake", "bar", "bell", "bike", "blame", "boy", "brick", "chair", "closet", "clue", "collar", "comment", "conference", "devil", "diet", "fear", "fuel", "glove", "jacket", "lunch", "monitor", "mortgage", "nurse", "pace", "panic", "peak", "plane", "reward", "row", "sandwich", "shock", "spite", "spray", "surprise", "till", "transition", "weekend", "welcome", "yard", "alarm", "bend", "bicycle", "bite", "blind", "bottle", "cable", "candle", "clerk", "cloud", "concert", "counter", "flower", "grandfather", "harm", "knee", "lawyer", "leather", "load", "mirror", "neck", "pension", "plate", "purple", "ruin", "ship", "skirt", "slice", "snow", "specialist", "stroke", "switch", "trash", "tune", "zone", "anger", "award", "bid", "bitter", "boot", "bug", "camp", "candy", "carpet", "cat", "champion", "channel", "clock", "comfort", "cow", "crack", "engineer", "entrance", "fault", "grass", "guy", "hell", "highlight", "incident", "island", "joke", "jury", "leg", "lip", "mate", "motor", "nerve", "passage", "pen", "pride", "priest", "prize", "promise", "resident", "resort", "ring", "roof", "rope", "sail", "scheme", "script", "sock", "station", "toe", "tower", "truck", "witness", "can", "will", "other", "use", "make", "good", "look", "help", "go", "great", "being", "still", "public", "read", "keep", "start", "give", "human", "local", "general", "specific", "long", "play", "feel", "high", "put", "common", "set", "change", "simple", "past", "big", "possible", "particular", "major", "personal", "current", "national", "cut", "natural", "physical", "show", "try", "check", "second", "call", "move", "pay", "let", "increase", "single", "individual", "turn", "ask", "buy", "guard", "hold", "main", "offer", "potential", "professional", "international", "travel", "cook", "alternative", "special", "working", "whole", "dance", "excuse", "cold", "commercial", "low", "purchase", "deal", "primary", "worth", "fall", "necessary", "positive", "produce", "search", "present", "spend", "talk", "creative", "tell", "cost", "drive", "green", "support", "glad", "remove", "return", "run", "complex", "due", "effective", "middle", "regular", "reserve", "independent", "leave", "original", "reach", "rest", "serve", "watch", "beautiful", "charge", "active", "break", "negative", "safe", "stay", "visit", "visual", "affect", "cover", "report", "rise", "walk", "white", "junior", "pick", "unique", "classic", "final", "lift", "mix", "private", "stop", "teach", "western", "concern", "familiar", "fly", "official", "broad", "comfortable", "gain", "rich", "save", "stand", "young", "heavy", "lead", "listen", "valuable", "worry", "handle", "leading", "meet", "release", "sell", "finish", "normal", "press", "ride", "secret", "spread", "spring", "tough", "wait", "brown", "deep", "display", "flow", "hit", "objective", "shoot", "touch", "cancel", "chemical", "cry", "dump", "extreme", "push", "conflict", "eat", "fill", "formal", "jump", "kick", "opposite", "pass", "pitch", "remote", "total", "treat", "vast", "abuse", "beat", "burn", "deposit", "print", "raise", "sleep", "somewhere", "advance", "consist", "dark", "double", "draw", "equal", "fix", "hire", "internal", "join", "kill", "sensitive", "tap", "win", "attack", "claim", "constant", "drag", "drink", "guess", "minor", "pull", "raw", "soft", "solid", "wear", "weird", "wonder", "annual", "count", "dead", "doubt", "feed", "forever", "impress", "repeat", "round", "sing", "slide", "strip", "wish", "combine", "command", "dig", "divide", "equivalent", "hang", "hunt", "initial", "march", "mention", "spiritual", "survey", "tie", "adult", "brief", "crazy", "escape", "gather", "hate", "prior", "repair", "rough", "sad", "scratch", "sick", "strike", "employ", "external", "hurt", "illegal", "laugh", "lay", "mobile", "nasty", "ordinary", "respond", "royal", "senior", "split", "strain", "struggle", "swim", "train", "upper", "wash", "yellow", "convert", "crash", "dependent", "fold", "funny", "grab", "hide", "miss", "permit", "quote", "recover", "resolve", "roll", "sink", "slip", "spare", "suspect", "sweet", "swing", "twist", "upstairs", "usual", "abroad", "brave", "calm", "concentrate", "estimate", "grand", "male", "mine", "prompt", "quiet", "refuse", "regret", "reveal", "rush", "shake", "shift", "shine", "steal", "suck", "surround", "bear", "brilliant", "dare", "dear", "delay", "drunk", "female", "hurry", "inevitable", "invite", "kiss", "neat", "pop", "punch", "quit", "reply", "representative", "resist", "rip", "rub", "silly", "smile", "spell", "stretch", "stupid", "tear", "temporary", "tomorrow", "wake", "wrap", "yesterday", "Thomas", "Tom", "Lieuwe"];

    var name = capFirst(name1[getRandomInt(0, name1.length + 1)]) + ' ' + capFirst(name2[getRandomInt(0, name2.length + 1)]);
    return name;

}

function getRandomInt(min, max) {
    return Math.floor(Math.random() * (max - min)) + min;
}

function capFirst(string) {
    return string.charAt(0).toUpperCase() + string.slice(1);
}

function get_style(e, styleName) {
    var styleValue = "";
    if (document.defaultView && document.defaultView.getComputedStyle) {
        styleValue = document.defaultView.getComputedStyle(e, "").getPropertyValue(styleName);
    } else if (e.currentStyle) {
        styleName = styleName.replace(/\-(\w)/g, function (strMatch, p1) {
            return p1.toUpperCase();
        });
        styleValue = e.currentStyle[styleName];
    }
    return styleValue;
}