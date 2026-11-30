// Imports
import { registerSettings } from "./settings.js"; 
import { BreathlessActor } from "./actor/BreathlessActor.js";
import { BreathlessItem } from "./item/BreathlessItem.js";
import { BreathlessActorSheet } from "./sheets/BreathlessActorSheet.js";
import { BreathlessItemSheet } from "./sheets/BreathlessItemSheet.js";
import { BREATHLESS } from "./config.js";

// Initialize system
Hooks.once("init", () => {
    CONFIG.breathless = BREATHLESS; 

    // Add namespace in global 
    game.breathless = {
        BreathlessActor,
        BreathlessItem,
        registerSettings,
    };
    
    CONFIG.Actor.documentClass = BreathlessActor;
    CONFIG.Item.documentClass = BreathlessItem;

    foundry.documents.collections.Actors.unregisterSheet("core", foundry.appv1.sheets.ActorSheet);
    foundry.documents.collections.Items.unregisterSheet("core", foundry.appv1.sheets.ItemSheet);

    foundry.documents.collections.Actors.registerSheet("breathless", BreathlessActorSheet, { makeDefault: true });
    foundry.documents.collections.Items.registerSheet("breathless", BreathlessItemSheet, { makeDefault: true });
    
    // Register system settings
    registerSettings();

    // Register handlebar helpers
    Handlebars.registerHelper('ife', function(arg1, arg2, options) {
        return (arg1 == arg2) ? options.fn(this) : options.inverse(this);
    });

    Handlebars.registerHelper('ifnot', function(arg1, arg2, options) {
        return (arg1 != arg2) ? options.fn(this) : options.inverse(this);
    });

    Handlebars.registerHelper("times", function(n, content) {
       let result = "";
       if (n==0 || n == null) return;
       for (let i = 0; i < n; i++) {
           result += content.fn(i)
       }
       return result;
    });

    //uppercases; needs work
    Handlebars.registerHelper("proper", function(content) {
        let result = "";
        result = content[0].toUpperCase() + content.substring(1);
        return result;
    });

    Handlebars.registerHelper("minus", function(arg1, arg2) {
        let result = arg1 - arg2;
        return result;
    });

    Handlebars.registerHelper("render", function(arg1){
        return new Handlebars.SafeString(arg1);
    });

    // Checks whether a game setting is active
    Handlebars.registerHelper("getSetting", function(arg){
        if (arg == "" || arg == "non" || arg == undefined) { return ; }
        return game.settings.get('breathless', arg);
    });

    /* Interference with Core ==> problem in GUI
    Handlebars.registerHelper("concat", function(...args){
        let result = "";
        for (let a of args) {
            result += a;
        }
        return result;
    });
    */

    Handlebars.registerHelper("getCustomName", function(a) {
        if (a == "none" || a == "None" || a == "") { return; }
        let result = "Name";
        let truncA = a.substring(0,3);
        result = truncA+result;
        return result;
    });

    Handlebars.registerHelper("and", function(a, b){
        return (a && b);
    });

    Handlebars.registerHelper("or", function(a, b){
        return (a || b);
    });
});

/**
 * Item and Message Hooks
 */
Hooks.on("preCreateItem", (item, data) => {
    if(item.parent != null) {
        let iType = item.type;
        let storMax = game.settings.get("breathless", "storage_max");
        let storName = game.settings.get("breathless", "storage_name");
        let pc = game.actors.get(item.parent._id);
        let gearList = pc.items.filter(i => i.type === "gear");
        let gearCount = gearList.length;

        if(iType === "gear" && gearCount >= storMax) {
            ui.notifications.warn(game.i18n.format('breathless.interface.warning.maxstorage', {storName: storName}));
            return false;
        }
    }
});

//  Hooks.on('renderChatMessage', (app, html) => {

//     html.on('click', '.taskroll-msg', event => {
//         event.preventDefault();
//         // NOTE: This depends on the exact card template HTML structure.
//         $(event.currentTarget).siblings('.taskroll-tt').slideToggle("fast");
//      });

//      html.on('click', '.taskroll-info', event => {
//         event.preventDefault();
//         // NOTE: This depends on the exact card template HTML structure.
//         $(event.currentTarget).siblings('.taskroll-tt').slideToggle("fast");
//      });
// });