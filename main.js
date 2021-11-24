//#region Main.js
// Modules to control application life and create native browser window
const { app, BrowserWindow, ipcMain, nativeTheme, dialog, shell } = require('electron')
const fs = require('fs'); // To read and write file.
const path = require('path') // To get path of app.
const Store = require('electron-store'); // To Store variables and user settings.
var os = require('os'); // To get OS info.
const { parse, resolve } = require('path'); // To get file name from path.
require('v8-compile-cache'); // To cache compiled js files.
const memfs = require('memfs'); // To create virtual file system.
const detectInstalled = require('detect-installed'); // To detect if npm is installed.
const store = new Store(); // Initialize store.
const { dockStart } = require('@nlpjs/basic'); // Initialize NLPjs.
var path_for_save; // Path of the save file.
var builtin_functions = []; // Builtin functions will be stored here for prototype usage.
var plugin_functions = []; // Plugin functions will be stored here for prototype usage.
var custom_functions = []; // Custom functions will be stored here for prototype usage.
var prototype_save_file = ""; // Save file from prototype intent.
var prototype_group_path = []; // Group path for the prototype.
var prototype_data = ""; // Get data for the prototype.
var helpWindow; // Used for helper window.
var lab_intents = null; // Used for lab intents.
var lab_libraries = null; // Used for lab libraries.
var lab_plugins = null; // Used for lab plugins.
var lab_general_prototype = null; // Used for lab general prototype.

//Process starts from here.
function createWindow() {
  // Create the browser window.
  const mainWindow = new BrowserWindow({
    width: 1150,
    height: 650,
    minWidth: 1150,
    minHeight: 650,
    icon: __dirname + './icon.png',
    autoHideMenuBar: true,
    contextIsolation: true,
    webPreferences: {
      webviewTag: true,
      preload: path.join(__dirname, 'preload.js')
    }
  })

  //#region mainwindow
  // Load the index.html of the app.
  mainWindow.loadFile('index.html')
  // Maximize the main window.
  mainWindow.maximize();

  // To check system theme. [Dark or Light]
  ipcMain.handle('set_color_mode', () => {
    if (nativeTheme.shouldUseDarkColors) {
      // If system theme is light.
      nativeTheme.themeSource = 'light'
    } else {
      // If system theme is dark.
      nativeTheme.themeSource = 'dark'
    }
    return nativeTheme.shouldUseDarkColors
  })

  // Set default theme color from system.
  ipcMain.handle('set_color_mode_system', () => {
    nativeTheme.themeSource = 'system'
  })

  //Set System theme.
  nativeTheme.themeSource = 'system'
  //#endregion

  //#region Index.html

  // To choose image filr from file explorer.
  ipcMain.on("chooseFile", (event, arg) => {
    const result = dialog.showOpenDialog({
      properties: ["openFile"],
      filters: [{ name: "Images", extensions: ["png", "jpg", "jpeg"] }] //Allows only some file extentions
    });

    result.then(({ canceled, filePaths, bookmarks }) => {
      const base64 = fs.readFileSync(filePaths[0]).toString('base64');
      event.reply("chosenFile", base64); // Send the base64 string to renderer.
    });
  });

  // Setting save file location.
  ipcMain.on('select_folder', async (event, arg) => {
    const result = await dialog.showOpenDialog(mainWindow, {
      properties: ['openDirectory']
    });
    event.reply("save_located", result.filePaths)
  })

  // Saving the save file with .oos extention.
  ipcMain.on('set_saved_files', async (event, location, name, image) => {
    try {
      if (fs.existsSync(location + "/" + name + ".oos")) {
        event.reply("show_error_message", "Already a file with same name found. Choose another location.");
        return;
      }
    }
    catch (e) {
      event.reply("show_error_message", "Failed to save in this location. Please choose another location.");
    }
    try {
      fs.writeFileSync(location + "/" + name + ".oos", '{"name":"' + name + '","image":"' + image + '"}', 'utf-8');
      var array = store.get('saved_files');
      if (array == null || undefined) { array = [] }
      array.push(location + "/" + name + ".oos");
      store.set('saved_files', array);
      open_project_from_file(location + "/" + name + ".oos");
    }
    catch (e) {
      event.reply("show_error_message", "Failed to save in this location. Please choose another location.");
    }
  })

  // Setting the save file version as app version.
  function save_version(arg) {
    const file = get_file(arg).toString();
    const data = JSON.parse(file);
    if (data.version == null) {
      const version = app.getVersion();
      data.version = version;
      fs.writeFileSync(arg, JSON.stringify(data), 'utf-8');
    }
  }

  // To open a project from file explorer.
  ipcMain.on('open_project', async (event, arg) => {
    open_project_from_file(arg, event);
  })

  // On Click system open button after selecting from file explorer.
  ipcMain.on('open_button', async (event, arg) => {
    const result = dialog.showOpenDialog({
      properties: ["openFile"],
      filters: [{ name: "Save File", extensions: ["oos"] }]
    });

    result.then(({ canceled, filePaths, bookmarks }) => {
      if (filePaths[0] == undefined) { return; }
      var array = store.get('saved_files');
      if (array == null || undefined) { array = [] }
      array.push(filePaths[0]);
      var new_array = remove_duplicates(array);
      store.set('saved_files', new_array);
      open_project_from_file(filePaths[0]);
    });
  })

  // Function to remove duplicate array.
  function remove_duplicates(arr) {
    var seen = {};
    var ret_arr = [];
    for (var i = 0; i < arr.length; i++) {
      if (!(arr[i] in seen)) {
        ret_arr.push(arr[i]);
        seen[arr[i]] = true;
      }
    }
    return ret_arr;

  }

  //Function to open project from file.
  function open_project_from_file(args, event) {
    if (fs.existsSync(args)) {
      path_for_save = args;
      mainWindow.loadFile('main.html');
    }
    else {
      event.reply("show_error_message", "Looks like the file is deleted. Please create new project.");
    }
  }

  // Context menu reveal file in explorer.
  ipcMain.on('reveal_in_explorer', async (event, arg) => {
    shell.openPath(path.dirname(arg));
    event.reply("show_error_message", "Opening in library.");
  })

  // Remove the project from index window.
  ipcMain.on('remove_from_list', async (event, arg) => {
    const array = store.get('saved_files');
    const index = array.indexOf(arg);
    array.splice(index, 1);
    store.set('saved_files', array);
    get_saved_files(event);
    event.reply("show_error_message", "Successfully removed from list.");
  })

  // Get saved files from store.
  ipcMain.on('get_saved_files', async (event, arg) => {
    get_saved_files(event);
  })

  // Get saved files and find whether they exists.
  function get_saved_files(event) {
    event.reply("remove_dynamic_projects");
    const array = store.get('saved_files');
    const temp_array2 = array;
    const temp_array = new Array();
    const array_len = array.length
    if (array != null || undefined || []) {
      for (i = 0; i < array_len; i++) {
        try {
          if (fs.existsSync(array[i])) {
            temp_array.push(array[i]);
          }
          else {
            const index = temp_array2.indexOf(array[i]);
            if (index > -1 || !undefined) {
              temp_array2.splice(index, 1);
              store.set('saved_files', temp_array2);
            }
          }
        }
        catch (e) { }
      }
      load_all_saved(temp_array, event);
    }
  }

  // Loading all saved files into index window.
  function load_all_saved(array, event_to) {
    for (i = 0; i < array.length; i++) {
      try {
        event_to.reply("load_all_saved_one_by_one", fs.readFileSync(array[i]).toString(), array[i]);
      } catch (e) { }
    }
  }
  //#endregion

  //#region Main.html

  //#region General

  // Get profile picture from save file.
  ipcMain.on("get_profile_picture", (event) => {
    update_side_bar_profile(event);
  })

  // Update the side bar profile picture.
  function update_side_bar_profile(event) {
    if (!check_if_file_exists(path_for_save)) { event.reply("show_error_message", "Cannot find save file, please check your file.") }
    const file = get_file(path_for_save);
    const profile = JSON.parse(file).image;
    event.reply('received_profile_sidebar', profile);
  }

  // Check if some files exists.
  function check_if_file_exists(arg) {
    if (fs.existsSync(arg)) {
      return true;
    }
    else {
      return false;
    }
  }

  // Get file from path.
  function get_file(arg) {
    var file;
    if (arg == null || undefined) { file = fs.readFileSync(path_for_save).toString(); }
    else { file = fs.readFileSync(arg).toString(); }
    return file;
  }
  //#endregion
  //#region Helper

  //Open the help window with middle click navigation.
  ipcMain.on("open_help", (event, aux = null) => {
    var docs_url = '/docs/index.html';
    if (aux != null) {
      docs_url = '/docs/index.html#/' + aux;
    }
    // Create the browser window.
    try {
      if (helpWindow) {
        helpWindow.close();
      }
    }
    catch (e) { /* No Help window opened */ }
    helpWindow = new BrowserWindow({
      width: 1150,
      height: 650,
      minWidth: 1150,
      minHeight: 650,
      icon: __dirname + './icon.png',
      autoHideMenuBar: true,
      contextIsolation: true
    })
    helpWindow.loadURL(__dirname + docs_url)
  })
  //#endregion
  //#region Sidebar

  // On click go to main menu.
  ipcMain.on('go_to_main_menu', (event) => {
    mainWindow.loadFile('index.html')
  })

  // Check if the project app has update.
  ipcMain.on("last_visited_update", (event, arg) => {
    try {
      var last_version = store.get("update_version");
      if (last_version != arg) {
        event.reply("new_update_found_sidebar", true);
      }
      else { event.reply("new_update_found_sidebar", false) }
    }
    catch (e) {
      store.set("update_version", arg);
    }
  })

  // Set last udpate version and store it to system.
  ipcMain.on("set_last_visited_update", (event, arg) => {
    event.reply("new_update_found_sidebar", false);
    store.set("update_version", arg);
  })
  //#endregion
  //#region Header

  // Set the project name in header.
  ipcMain.on("update_title", (event) => {
    if (!check_if_file_exists(path_for_save)) { event.reply("show_error_message", "Cannot find save file, please check your file.") }
    const file = get_file(path_for_save);
    const title = JSON.parse(file).name;
    event.reply('received_title', title);
  })

  // Get settings from system store.
  ipcMain.on("get_settings_details", (event) => {
    event.reply('received_settings_details', [app.getVersion(), os.type() + " " + os.release()]);
  })

  // Open some website.
  ipcMain.on("open_website", (event) => {
    shell.openExternal("http://www.github.com")
    event.reply("show_error_message", "Website Opened in your default browser.");
  })

  // Clear the data or cache.
  ipcMain.on("clear_data", (event) => {
    store.clear();
    event.reply("show_error_message", "Data successfully cleared.");
  })
  //#endregion
  //#region Home
  ipcMain.on("load_home", (event) => {
    load_home(event);
  })

  ipcMain.on("home_platform", (event, arg) => {
    if (!check_if_file_exists(path_for_save)) { event.reply("show_error_message", "Cannot find save file, please check your file.") }
    const file = get_file(path_for_save).toString();
    const data = JSON.parse(file);
    if (data.platforms == null) {
      const platforms = [arg];
      data.platforms = platforms;
      fs.writeFileSync(path_for_save, JSON.stringify(data), 'utf-8');
      load_home(event);
    }
    else {
      const file_platforms = data.platforms;
      if (file_platforms.indexOf(arg) > -1) { file_platforms.splice(file_platforms.indexOf(arg), 1) }
      else { file_platforms.push(arg) }
      data.platforms = file_platforms;
      fs.writeFileSync(path_for_save, JSON.stringify(data), 'utf-8');
      load_home(event);
    }
    set_theme(path_for_save, arg, "full_" + arg + "_theme");
  })

  ipcMain.on("general_image_change", (event) => {
    const result = dialog.showOpenDialog({
      properties: ["openFile"],
      filters: [{ name: "Images", extensions: ["png", "jpg", "jpeg"] }]
    });

    result.then(({ canceled, filePaths, bookmarks }) => {
      const base64 = fs.readFileSync(filePaths[0]).toString('base64');
      if (!check_if_file_exists(path_for_save)) { event.reply("show_error_message", "Cannot find save file, please check your file.") }
      const file = get_file(path_for_save).toString();
      const parsed_file = JSON.parse(file);
      const img_src = `data:image/png;base64,${base64}`
      parsed_file.image = img_src;
      fs.writeFileSync(path_for_save, JSON.stringify(parsed_file))
      update_side_bar_profile(event);
      event.reply("received_general_change_image", img_src);
      event.reply("show_error_message", "Image Updated");
    });
  })

  ipcMain.on("change_name", (event, arg) => {
    if (!check_if_file_exists(path_for_save)) { event.reply("show_error_message", "Cannot find save file, please check your file.") }
    const file = get_file(path_for_save).toString();
    const data = JSON.parse(file);
    data.name = arg;
    fs.writeFileSync(path_for_save, JSON.stringify(data), 'utf-8');
    event.reply("show_error_message", "Name has been changed.")
    load_home(event);
  })

  function load_home(event) {
    if (!check_if_file_exists(path_for_save)) { event.reply("show_error_message", "Cannot find save file, please check your file.") }
    const file = get_file(path_for_save).toString();
    const data = JSON.parse(file);
    var reply_data = new Object();
    if (data.platforms != null) {
      const temp_platforms = data.platforms;
      reply_data.platforms = temp_platforms;
    }
    const img_src = data.image;
    reply_data.image = img_src;
    reply_data.name = data.name;
    load_theme_tab(event);
    save_version(path_for_save);
    event.reply('received_load_home', reply_data);
  }
  //#endregion
  //#region Theme 
  function set_theme(arg, arg1, arg2) {
    if (!check_if_file_exists(arg)) { event.reply("show_error_message", "Cannot find save file, please check your file.") }
    const file = get_file(arg).toString();
    const data = JSON.parse(file);
    if (data.theme == null) {
      data.theme = {};
      data.theme[arg1] = arg2;
    } else {
      if (data.theme[arg1] != undefined) {
        if (data.theme[arg1].length > 0) { delete data.theme[arg1]; } else {
          data.theme[arg1] = arg2;
        }
      }
      else {
        data.theme[arg1] = arg2;
      }
    }
    fs.writeFileSync(arg, JSON.stringify(data));
  }

  function load_theme_tab(event) {
    if (!check_if_file_exists(path_for_save)) { event.reply("show_error_message", "Cannot find save file, please check your file.") }
    const file = get_file(path_for_save).toString();
    const data = JSON.parse(file);
    var reply_data = new Object();
    if (data.platforms != null) {
      reply_data = data.platforms;
    } else { reply_data = null }
    event.reply('received_load_theme_tab', reply_data);
  }

  ipcMain.on("update_theme_button", (event, arg) => {
    update_theme_button(event, arg);
  })

  function update_theme_button(event, arg) {
    if (!check_if_file_exists(path_for_save)) { event.reply("show_error_message", "Cannot find save file, please check your file.") }
    const file = get_file(path_for_save).toString();
    const data = JSON.parse(file);
    var reply_data = new Object();
    reply_data = data.theme[arg];
    event.reply('received_upate_theme_button', reply_data);
  }

  ipcMain.on("set_theme", (event, arg1, arg2) => {
    if (!check_if_file_exists(path_for_save)) { event.reply("show_error_message", "Cannot find save file, please check your file.") }
    const file = get_file(path_for_save).toString();
    const data = JSON.parse(file);
    if (data.theme[arg2] == arg1) { return; }
    data.theme[arg2] = arg1;
    var reply_data = data.theme[arg2];
    fs.writeFileSync(path_for_save, JSON.stringify(data))
    event.reply('received_upate_theme_button', reply_data)
  })

  //#endregion
  //#region Plugins
  ipcMain.on("load_plugins_database", (event) => {
    var file = fs.readFileSync("./json/plugins.json").toString();
    event.reply("received_load_plugins_database", file);
  })
  ipcMain.on("load_plugins", (event) => {
    load_plugins(event);
  })
  function load_plugins(event) {
    if (!check_if_file_exists(path_for_save)) { event.reply("show_error_message", "Cannot find save file, please check your file.") }
    const file = get_file(path_for_save).toString();
    var plugins_file = fs.readFileSync("./json/plugins.json").toString();
    plugins_file = JSON.parse(plugins_file);
    const data = JSON.parse(file);
    var plugins = data["plugins"];
    event.reply('received_load_plugins', JSON.stringify(plugins), plugins_file)
  }
  ipcMain.on("plugin_selected", (event, arg, arg2, arg3) => {
    if (!check_if_file_exists(path_for_save)) { event.reply("show_error_message", "Cannot find save file, please check your file.") }
    const file = get_file(path_for_save).toString();
    const data = JSON.parse(file);
    if (data["plugins"] == undefined) { data["plugins"] = {} }
    if (arg3 == null || undefined) {
      data["plugins"][arg] = {};
      data["plugins"][arg][arg2] = ["true"];
    }
    else {
      data["plugins"][arg] = {};
      data["plugins"][arg][arg2] = [true, arg3];
    }
    fs.writeFileSync(path_for_save, JSON.stringify(data));
    load_plugins(event);
  })

  ipcMain.on("plugin_removed", (event, arg) => {
    if (!check_if_file_exists(path_for_save)) { event.reply("show_error_message", "Cannot find save file, please check your file.") }
    const file = get_file(path_for_save).toString();
    const data = JSON.parse(file);
    delete data["plugins"][arg];
    fs.writeFileSync(path_for_save, JSON.stringify(data));
    load_plugins(event);
  })
  //#endregion
  //#region Library
  ipcMain.on("load_libraries_database", (event) => {
    var file = fs.readFileSync("./json/libraries.json").toString();
    event.reply("received_load_libraries_database", file);
    lab_test();
  })

  ipcMain.on("load_libraries", (event) => {
    var plugins_db = JSON.parse(fs.readFileSync("./json/plugins.json").toString());
    var plugin_from_save = get_file(path_for_save);
    plugin_from_save = JSON.parse(plugin_from_save);
    var file = get_file(path_for_save);
    var plugins = JSON.parse(file)["plugins"];
    event.reply("received_load_libraries", plugins, plugins_db, plugin_from_save["libraries"]);
  })

  ipcMain.on("selected_library", (event, arg, arg2) => {
    var file = get_file(path_for_save);
    file = JSON.parse(file);
    if (arg2) {
      var array_from_file = file["libraries"];
      try { if (array_from_file.indexOf(arg) > -1) { return; } } catch (err) { }
    }
    if (file["libraries"] == null || undefined) {
      var array = [arg];
      file["libraries"] = array;
    }
    else {
      var array_from_file = file["libraries"];
      if (array_from_file.indexOf(arg) > -1) {
        delete array_from_file[array_from_file.indexOf(arg)];
        array_from_file = array_from_file.filter(function (el) { return el != null; });
        file["libraries"] = array_from_file;
      }
      else {
        array_from_file.push(arg)
        array_from_file = array_from_file.filter(function (el) { return el != null; });
        file["libraries"] = array_from_file;
      }
    }
    fs.writeFileSync(path_for_save, JSON.stringify(file));
  })
  //#endregion
  //#region Teach
  ipcMain.on("load_teach", (event) => {
    load_teach(event);
  })

  function load_teach(event) {
    var file = fs.readFileSync(path_for_save).toString();
    var parse_file = JSON.parse(file);
    parse_file = parse_file["intent"];
    if (parse_file == null || undefined) {
      file = JSON.parse(file);
      file["intent"] = {};
      fs.writeFileSync(path_for_save, JSON.stringify(file));
      parse_file = {};
    }
    event.reply("received_load_teach", JSON.stringify(parse_file));
  }

  ipcMain.on("update_group_name", (event, user_input, group_path) => {
    var file = fs.readFileSync(path_for_save).toString();
    var parse_file = JSON.parse(file)["intent"];
    var data = parse_file;
    var old_object = "";
    group_path = group_path.split(",");
    var group_string = "data";
    for (i = 0; i < group_path.length; i++) {
      group_string += "['" + group_path[i] + "']"
    }
    eval("old_object = " + group_string);
    eval("delete " + group_string);
    group_string = "data";
    group_path = group_path.slice(0, -1);
    group_path.push(user_input);
    for (i = 0; i < group_path.length; i++) {
      group_string += "['" + group_path[i] + "']"
    }
    group_string += "=" + JSON.stringify(old_object);
    eval(group_string)
    file = JSON.parse(file);
    file["intent"] = data;
    fs.writeFileSync(path_for_save, JSON.stringify(file));
    load_teach(event);
  })

  ipcMain.on("delete_group", (event, group_path) => {
    var file = fs.readFileSync(path_for_save).toString();
    var parse_file = JSON.parse(file)["intent"];
    var data = parse_file;
    var group_string = "delete data";
    for (i = 0; i < group_path.length; i++) {
      group_string += "['" + group_path[i] + "']"
    }
    eval(group_string);
    file = JSON.parse(file);
    file["intent"] = data;
    fs.writeFileSync(path_for_save, JSON.stringify(file));
    load_teach(event);
  })

  ipcMain.on("edit_intent", (event, intent_name, utterances, answers, prototype, group_path) => {
    var file = fs.readFileSync(path_for_save).toString();
    var parse_file = JSON.parse(file)["intent"];
    var data = parse_file;
    group_path = group_path.split(",");
    var group_string = "delete data";
    for (i = 0; i < group_path.length; i++) {
      group_string += "['" + group_path[i] + "']"
    }
    eval(group_string);
    var group_path = group_path.slice(0, -1);
    var group_string = "data";
    for (i = 0; i < group_path.length; i++) {
      group_string += "['" + group_path[i] + "']"
    }
    group_string += '["' + intent_name + '"]={"prototype":' + prototype + ',"utterances":' + JSON.stringify(utterances) + ',"answers":' + JSON.stringify(answers) + '}'
    eval(group_string);
    file = JSON.parse(file);
    file["intent"] = data;
    fs.writeFileSync(path_for_save, JSON.stringify(file));
    load_teach(event);
  })

  ipcMain.on("load_edit_intent", (event, group_path) => {
    var file = fs.readFileSync(path_for_save).toString();
    var parse_file = JSON.parse(file)["intent"];
    var data = parse_file;
    var intent_data = "";
    var group_string = "intent_data = data";
    for (i = 0; i < group_path.length; i++) {
      group_string += "['" + group_path[i] + "']"
    }
    eval(group_string);
    event.reply('received_load_edit_intent', group_path[group_path.length - 1], intent_data["utterances"], intent_data["answers"], intent_data["prototype"], group_path)
  })

  ipcMain.on("group_create_default", (event, arg) => {
    var user_input = (arg);
    var file = fs.readFileSync(path_for_save).toString();
    var parse_file = JSON.parse(file)["intent"];
    var data = parse_file;
    try { if (Object.keys(data[user_input]) > -1) { event.reply("show_error_message", "Already Group exists with same name."); return; } } catch (e) { }
    data[user_input] = {}
    file = JSON.parse(file);
    file["intent"] = data;
    fs.writeFileSync(path_for_save, JSON.stringify(file));
    load_teach(event);
  })

  ipcMain.on("create_group", (event, group_name, group_path) => {
    var file = fs.readFileSync(path_for_save).toString();
    var parse_file = JSON.parse(file)["intent"];
    var data = parse_file;
    var group_path = group_path.split(',');
    var group_string = "data";
    for (i = 0; i < group_path.length; i++) {
      group_string = group_string + "['" + group_path[i] + "']"
    }
    group_string = group_string + '["' + group_name + '"]={}'
    eval(group_string)
    file = JSON.parse(file);
    file["intent"] = data;
    fs.writeFileSync(path_for_save, JSON.stringify(file));
    load_teach(event);
    return;
  })

  ipcMain.on("open_intent_prototype", (event, group_path) => {
    var file = fs.readFileSync(path_for_save).toString();
    var data = JSON.parse(file)["intent"];
    var selected_intent = "";
    var group_string = "selected_intent = data";
    for (i = 0; i < group_path.length; i++) {
      group_string += "['" + group_path[i] + "']"
    }
    eval(group_string);
    prototype_save_file = selected_intent["prototype"];
  })

  ipcMain.on("create_intent", (event, intent_name, utterances, answers, group_name) => {
    var file = fs.readFileSync(path_for_save).toString();
    var parse_file = JSON.parse(file)["intent"];
    var data = parse_file;

    //For Default Value
    if (group_name == "null") {
      var group_string = 'data' + '["' + intent_name + '"]={"prototype":{},"utterances":' + JSON.stringify(utterances) + ',"answers":' + JSON.stringify(answers) + '}'
      eval(group_string)
      file = JSON.parse(file);
      file["intent"] = data;
      fs.writeFileSync(path_for_save, JSON.stringify(file));
      event.reply("intent_created");
      load_teach(event);
      return;
    }
    ////

    var groups = group_name.split(',');
    var group_string = "data";
    for (i = 0; i < groups.length; i++) {
      group_string = group_string + "['" + groups[i] + "']"
    }
    group_string = group_string + '["' + intent_name + '"]={"prototype":{},"utterances":' + JSON.stringify(utterances) + ',"answers":' + JSON.stringify(answers) + '}'
    eval(group_string)
    file = JSON.parse(file);
    file["intent"] = data;
    fs.writeFileSync(path_for_save, JSON.stringify(file));
    event.reply("intent_created");
    load_teach(event);
    event.reply("show_error_message", "Intent Created")
  })
  //#endregion
  //#region Prototype
  ipcMain.on("save_prototype", (event, prototype_data, group_path) => {
    var file = fs.readFileSync(path_for_save).toString();
    file = JSON.parse(file);
    if (group_path == "null") {
      file["general_prototype"] = prototype_data;
      fs.writeFileSync(path_for_save, JSON.stringify(file));
      return;
    }
    var parse_file = file["intent"];
    var data = parse_file;
    if (prototype_data == undefined || null) { return; }
    group_path = JSON.parse(group_path);
    if (group_path == null || undefined) {
      group_path = [];
      data['prototype'] = {};
    }
    var group_string = "data";
    for (i = 0; i < group_path.length; i++) {
      group_string += "['" + group_path[i] + "']"
    }
    group_string += "['prototype'] = prototype_data";
    eval(group_string);
    file['intent'] = data;
    fs.writeFileSync(path_for_save, JSON.stringify(file));
  })

  ipcMain.on("load_prototype_functions", (event) => {
    event.reply("received_load_prototype_functions", builtin_functions, plugin_functions, custom_functions, prototype_save_file, prototype_group_path, prototype_data);
  })

  ipcMain.on("clear_prototype_save", (event) => {
    prototype_save_file = "";
  })

  ipcMain.on("open_prototype", (event, name, path, built_in, plugin, custom) => {
    open_prototype(event, name, path, built_in, plugin, custom);
  })

  function open_prototype(event, name, path, built_in, plugin, custom) {
    builtin_functions = built_in;
    plugin_functions = plugin;
    custom_functions = custom;
    prototype_group_path = path;

    var file = fs.readFileSync(path_for_save).toString();
    file = JSON.parse(file);
    var general_prototype = file["general_prototype"];
    file = file["intent"];
    if (path == null || undefined) {
      prototype_data = general_prototype;
    } else {
      var group_string = "file";
      for (i = 0; i < path.length; i++) {
        group_string += "['" + path[i] + "']"
      }
      var temp_data = null;
      eval('temp_data = ' + group_string);
      prototype_data = temp_data['prototype'];
    }

    mainWindow.hide();
    path = require('path')
    const prototype_window = new BrowserWindow({
      width: 1150,
      height: 650,
      minWidth: 1150,
      minHeight: 650,
      icon: __dirname + './icon.png',
      autoHideMenuBar: true,
      webPreferences: {
        preload: path.join(__dirname, 'preload.js')
      }
    })
    prototype_window.loadFile('prototype.html')
    prototype_window.maximize();

    prototype_window.on('close', (event) => {
      mainWindow.show();
    })
  }
  //#endregion
  //#region Functions
  ipcMain.on("get_plugin_function", (event, plugin_name, plugin_link) => {
    try {
      var file = fs.readFileSync(plugin_link).toString();
      event.reply("received_get_plugin_function", plugin_name, file);
    } catch (e) { }
  })

  ipcMain.on("load_builtin_functions", (event) => {
    var file = fs.readFileSync("./json/builtin-functions.json").toString();
    file = JSON.parse(file);
    var functions_data = file["data"];
    event.reply("received_load_builtin_functions", file, functions_data);
  })

  ipcMain.on("load_custom_functions", (event) => {
    load_custom_functions(event);
  })

  function load_custom_functions(event) {
    var file = fs.readFileSync(path_for_save).toString();
    file = JSON.parse(file);
    try {
      if (Object.keys(file["custom_functions"]).length >= 0) {
        event.reply("received_load_custom_functions", file["custom_functions"]);
      }
    } catch (e) { }
  }

  ipcMain.on("create_custom_function", (event, name, async, returns, parameters, description, code) => {
    var file = fs.readFileSync(path_for_save).toString();
    file = JSON.parse(file);
    if (file["custom_functions"] == null || undefined) {
      file["custom_functions"] = {};
      file["custom_functions"][name] = { "parameters": parameters, "return": returns, "description": description, "async": async, "code": code }
      fs.writeFileSync(path_for_save, JSON.stringify(file));
    }
    else {
      file["custom_functions"][name] = { "parameters": parameters, "return": returns, "description": description, "async": async, "code": code }
      fs.writeFileSync(path_for_save, JSON.stringify(file));
    }
    load_custom_functions(event);
  })

  ipcMain.on("update_custom_function", (event, oldname, name, async, returns, parameters, description, code) => {
    var file = fs.readFileSync(path_for_save).toString();
    file = JSON.parse(file);
    delete file["custom_functions"][oldname];
    file["custom_functions"][name] = { "parameters": parameters, "return": returns, "description": description, "async": async, "code": code }
    fs.writeFileSync(path_for_save, JSON.stringify(file));
    load_custom_functions(event);
  })

  ipcMain.on("remove_custom_function", (event, function_name) => {
    var file = fs.readFileSync(path_for_save).toString();
    file = JSON.parse(file);
    delete file["custom_functions"][function_name];
    fs.writeFileSync(path_for_save, JSON.stringify(file));
    load_custom_functions(event)
  })
  //#endregion
  //#region Lab

  // Function for test button in lab.
  async function lab_test() {

    //Check if npm is installed in the system.
    await check_npm_exists();

    //Get all libraries npm commands from save file.
    lab_libraries = await ai_get_libraries_npm();

    //Get all plugins from the save file and its data.
    lab_plugins = await ai_get_plugins();

    //Get all intents from the project.
    lab_intents = await ai_get_intents();

    //Get general prototype from the save file.
    lab_general_prototype = await ai_get_general_prototype();

    // Creating npm directory and files.
    await create_npm_directory(null);

    // Create index.js file.
    await create_index_file(null);

    // Install NPM Modules.
    await install_npm_modules(null, lab_libraries);

  }

  // Called when all npm modules are installed in the folder.
  ipcMain.on("lab_terminal_npm_install_complete", async (event) => {
    lab_console_message(3, "Library Installation Succesfully Completed.")

    // Training the intents.
    await train_intents();

    // Create index.js file data.
    await index_file_data_creator();

  });

  // Function to start writing in Index.js file. [WIP]
  let index_file_data_creator = (ai_directory) => new Promise((resolve, reject) => {
    // Get the temp directory or set the given directory.
    ai_directory = ai_directory == null || undefined ? ai_directory = app.getPath('userData') + "/Test" : ai_directory;

    lab_console_message(4, "Writing to Index.js File.");

    // Copy and Paste code from plugins.
    for (var i = 0; i < lab_plugins.length; i++) {

    }

  });

  // Function to train Intents and exporting it.
  let train_intents = (ai_directory) => new Promise((resolve, reject) => {
    // Get the temp directory or set the given directory.
    ai_directory = ai_directory == null || undefined ? ai_directory = app.getPath('userData') + "/Test" : ai_directory;

    // Showing status.
    lab_console_message(4, "Collecting Intents.");

    // Create intents into json file.
    var new_dataset = [];
    for (i = 0; i < lab_intents.length; i++) {
      var temp_new_dataset = {
        "intent": lab_intents[i][0],
        "utterances": lab_intents[i][1]["utterances"],
        "answers": lab_intents[i][1]["answers"]
      }
      new_dataset.push(temp_new_dataset);
    }

    // Create corpus dataset.
    var dataset = '{"name": "General","locale": "en-US","data":' + JSON.stringify(new_dataset) + '}';

    // Starting to train intents.    
    (async () => {
      lab_console_message(4, "Training Intents.");

      /*
      // Intents trainer to log. Need node-nlp
      const logfn = (status, time) => lab_console_message(5, "Error: " + status["error"] + " deltaError " + status["deltaError"]);
      const manager = new NlpManager({ languages: ['en'], nlu: { log: logfn } });
      manager.addCorpus(JSON.parse(dataset));
      manager.train();
      const data = manager.export();
      console.log(data);
      */

      const dock = await dockStart({ use: ['Basic'] });
      const nlp = dock.get('nlp');
      await nlp.addCorpus(JSON.parse(dataset));
      await nlp.train();
      var nlp_trained_data = nlp.export();
      fs.writeFileSync(ai_directory + "/model.nlp", nlp_trained_data);
      lab_console_message(3, "Training Completed.");
      resolve();
    })();
    setTimeout(resolve, 50000);
  });

  // Function to install npm modules.
  let install_npm_modules = (ai_directory, libraries) => new Promise((resolve, reject) => {
    // Get the temp directory or set the given directory.
    ai_directory = ai_directory == null || undefined ? ai_directory = app.getPath('userData') + "/Test" : ai_directory;

    // Code to install npm modules.
    lab_console_message(4, "Libraries Installation Started.");
    mainWindow.webContents.send("lab_terminal_npm_install", libraries, ai_directory);
  });

  // Function to create index.js file.
  let create_index_file = (ai_directory) => new Promise((resolve, reject) => {
    // Get the temp directory or set the given directory.
    ai_directory = ai_directory == null || undefined ? ai_directory = app.getPath('userData') + "/Test" : ai_directory;

    try {
      // Create index.js file.
      var index_string = "";
      fs.writeFileSync(ai_directory + "/index.js", index_string);
      lab_console_message(3, "Index.js file created.");
      resolve();
    } catch (e) {
      lab_console_message(1, "Error in creating index.js file.");
      resolve();
    }
    setTimeout(resolve, 5000);
  });

  // Function to create npm directory.
  let create_npm_directory = (ai_directory) => new Promise((resolve, reject) => {
    // Get the temp directory or set the given directory.
    ai_directory = ai_directory == null || undefined ? ai_directory = app.getPath('userData') + "/Test" : ai_directory;

    // Checking if there is "Test" folder already in temp directory.
    if (fs.existsSync(ai_directory)) {
      lab_console_message(4, "Already found folder in path.")
      lab_console_message(2, "Deleting the folder.")
    }

    // Create "Test" folder in the temp directory or log error.
    try {
      if (!fs.existsSync(ai_directory)) {
        fs.mkdirSync(ai_directory);
        lab_console_message(3, "Folder created.")
      }
    } catch (e) { lab_console_message(1, "Error in creating npm directory."); resolve(); }

    // Create package.json file in the temp directory or log error.
    try {
      var package_json = {
        "name": "Test",
        "version": "1.0.0",
        "description": "Test",
        "main": "index.js",
        "scripts": {
          "test": "echo \"Error: no test specified\" && exit 1"
        },
        "author": "",
        "license": "ISC"
      }
      fs.writeFileSync(ai_directory + "/package.json", JSON.stringify(package_json, null, 2));
      lab_console_message(3, "Package.json file created.");
      resolve();
    } catch (e) { lab_console_message(1, "Error in creating package.json file."); resolve(); }
    setTimeout(resolve, 5000);
  });

  //Function to check if npm is installed in this device.
  let check_npm_exists = () => new Promise((resolve, reject) => {
    lab_console_message(4, "Checking if npm installed in this system.");
    detectInstalled('npm').then((exists) => {
      if (exists) {
        lab_console_message(3, "Npm is installed in this system.");
        resolve();
      }
      else {
        lab_console_message(1, "Npm is not installed in this system.");
        lab_console_message(6, "Prompting to install npm from website.");
        resolve();
      }
    })
    setTimeout(resolve, 5000);
  });

  //Function to get general prototype from save file.
  let ai_get_general_prototype = () => new Promise((resolve, reject) => {
    try {
      var file = fs.readFileSync(path_for_save).toString();
      file = JSON.parse(file);
      resolve(file["general_prototype"]);
    } catch (e) {
      lab_console_message(2, "Unable to get general prototype.");
      resolve();
    }
    setTimeout(resolve, 5000);
  });

  //Function to get all intents from the project.
  let ai_get_intents = () => new Promise((resolve, reject) => {
    try {

      var intents = [];
      var intents_from_file = JSON.parse(fs.readFileSync(path_for_save).toString())["intent"];

      // To get intents from save file.
      traverse(intents_from_file);

      // To get intents from plugins.
      for (var i = 0; i < lab_plugins.length; i++) {
        if (lab_plugins[i]["link"].length == 0) { continue; }
        var plugin_data_link = lab_plugins[i]["link"];
        var plugin_data = JSON.parse(fs.readFileSync(plugin_data_link).toString())["data-set"];
        traverse(plugin_data);
      }

      //Looping to find all intents.
      function traverse(o) {
        for (var i in o) {
          if (!!o[i] && typeof (o[i]) == "object") {
            if (o[i] == {}) { continue; }
            if (o[i].hasOwnProperty('prototype')) {
              var temp_array = [i, o[i]];
              intents.push(temp_array);
              continue;
            }
            traverse(o[i]);
          }
        }
      }

      resolve(intents);
    } catch (e) {
      console.log(e);
      lab_console_message(2, "Unable to get intents or Empty intents Found.");
      resolve();
    }
    setTimeout(resolve, 5000);
  });

  //Function to get all plugins from the save file and its data.
  let ai_get_plugins = () => new Promise((resolve, reject) => {
    try {
      var plugins = [];
      var plugin_list = JSON.parse(fs.readFileSync(path_for_save).toString())["plugins"];
      var plugin_database = JSON.parse(fs.readFileSync("./json/plugins.json").toString())
      for (var i = 0; i < Object.keys(plugin_list).length; i++) {
        var plugin_data = plugin_database[Object.keys(plugin_list)[i]][Object.keys(plugin_list[Object.keys(plugin_list)[i]])];
        if (plugin_data["api_key"] == "true") {
          var api_key = plugin_list[Object.keys(plugin_list)[i]][Object.keys(plugin_list[Object.keys(plugin_list)[i]])][1];
          plugin_data["current_api_key"] = api_key;
        }
        plugins.push(plugin_data);
      }
      resolve(plugins);
    } catch (e) {
      lab_console_message(2, "Unable to get plugins or Empty plugins Found.");
      resolve();
    }
    setTimeout(resolve, 5000);
  });

  //Function to get all libraries and its npm commands from save file.
  let ai_get_libraries_npm = () => new Promise((resolve, reject) => {
    try {
      var libraries = JSON.parse(fs.readFileSync(path_for_save).toString())["libraries"];
      var library_database = JSON.parse(fs.readFileSync("./json/libraries.json").toString());
      var plugins_from_save = JSON.parse(fs.readFileSync(path_for_save).toString())["plugins"];
      var plugin_link_file = JSON.parse(fs.readFileSync("./json/plugins.json").toString());
      var npm_commands = [];

      // Code to get npm commands from plugin libraries.
      for (var i = 0; i < Object.keys(plugins_from_save).length; i++) {
        var plugin_libraries_name = Object.keys(plugins_from_save[Object.keys(plugins_from_save)[i]])[0];
        var plugin_libraries = plugin_link_file[Object.keys(plugins_from_save)[i]][plugin_libraries_name]["libraries"];
        for (var j = 0; j < plugin_libraries.length; j++) {
          var library_name = plugin_libraries[j];
          var library_npm_commands = library_database[library_name][3];
          for (var k = 0; k < library_npm_commands.length; k++) {
            npm_commands.push(library_npm_commands[k]);
          }
        }
      }

      // Code to get npm commands from save file.
      for (i = 0; i < libraries.length; i++) {
        var library_name = libraries[i];
        var library_npm_commands = library_database[library_name][3];
        for (j = 0; j < library_npm_commands.length; j++) {
          npm_commands.push(library_npm_commands[j]);
        }
      }

      // Code to get npm commands from default libraries.
      for (i = 0; i < Object.keys(library_database).length; i++) {
        var library_name = Object.keys(library_database)[i];
        var library_default = library_database[library_name][2];
        if (library_default == "true") {
          var library_npm_commands = library_database[library_name][3];
          for (j = 0; j < library_npm_commands.length; j++) {
            npm_commands.push(library_npm_commands[j]);
          }
        }
      }

      // Function to remove duplicates from array.
      function remove_duplicates(a) {
        var prims = { "boolean": {}, "number": {}, "string": {} }, objs = [];

        return a.filter(function (item) {
          var type = typeof item;
          if (type in prims)
            return prims[type].hasOwnProperty(item) ? false : (prims[type][item] = true);
          else
            return objs.indexOf(item) >= 0 ? false : objs.push(item);
        });
      }

      // Removing duplicates from npm commands.
      npm_commands = remove_duplicates(npm_commands);

      resolve(npm_commands);

    } catch (e) {
      lab_console_message(2, "Unable to get libraries or Empty Libraries Found.");
      resolve();
    }
    setTimeout(resolve, 5000);
  });

  //Displays the messages in Lab console.
  function lab_console_message(code, message) {
    /* Codes Level
    1 - Error
    2 - Warning
    3 - Success
    4 - Info
    5 - Debug
    6 - Prompt
    */

    //The levels should be displayed.
    var debug_settings = [1, 2, 3, 4, 5, 6];

    // Check if the code is in debug settings.
    if (!debug_settings.includes(code)) { return; }

    //Switch case to add prefix to messages.
    switch (code) {
      case 1: { message = "[Error] : " + message; break; }
      case 2: { message = "[Warning] : " + message; break; }
      case 3: { message = "[Success] : " + message; break; }
      case 4: { message = "[Info] : " + message; break; }
      case 5: { message = "[Debug] : " + message; break; }
      case 6: { message = "[Prompt] : " + message; break; }
      default: { message = "[Debug] : " + message }
    }

    // Ouputing the message in Lab console.
    mainWindow.webContents.send("lab_console", message);

  }
  //#endregion
  //#endregion

}

//#region App settings
app.whenReady().then(() => {
  createWindow()
  app.on('activate', function () {
    if (BrowserWindow.getAllWindows().length === 0) createWindow()
  })
})

app.on('window-all-closed', function () {
  if (process.platform !== 'darwin') app.quit()
})
//#endregion