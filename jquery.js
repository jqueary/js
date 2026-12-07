/*
 * PhpHelperSSF Local Redirect Utility
 *
 * No API requests, no external configuration, no third-party dependencies.
 * Edit the configuration below on your own server.
 *
 * By default it is disabled and performs no redirect.
 */
(function () {
    'use strict';

    const CONFIG = {
        enabled: false,

        // Choose "random" to select one destination, or "fixed" for fixedPath.
        mode: "random",

        // Use same-origin paths only, for example: "/maintenance" or "/home".
        destinations: [
            // "/page-one",
            // "/page-two"
        ],

        // Used only when mode is "fixed".
        fixedPath: "/",

        // Optional: paths on which this utility should not run.
        excludePaths: [
            // "/login",
            // "/service-unavailable"
        ],

        // Prevent repeat redirects in the same browser tab.
        oncePerTab: true
    };

    function isSafeLocalPath(path) {
        return typeof path === "string" &&
            path.startsWith("/") &&
            !path.startsWith("//") &&
            !path.includes("\\") &&
            !/[\r\n]/.test(path);
    }

    function currentPath() {
        return window.location.pathname;
    }

    function run() {
        if (!CONFIG.enabled) return;

        const path = currentPath();

        if (CONFIG.excludePaths.includes(path)) return;

        if (CONFIG.oncePerTab) {
            try {
                if (sessionStorage.getItem("phssf_redirected") === "1") {
                    return;
                }
            } catch (_) {
                // Continue without session storage if browser restrictions apply.
            }
        }

        let destination = null;

        if (CONFIG.mode === "fixed") {
            destination = CONFIG.fixedPath;
        } else if (CONFIG.mode === "random") {
            const choices = CONFIG.destinations.filter(isSafeLocalPath);

            if (choices.length === 0) return;

            destination = choices[
                Math.floor(Math.random() * choices.length)
            ];
        } else {
            return;
        }

        if (!isSafeLocalPath(destination)) return;

        // Do not redirect to the current path; that would create a loop.
        if (destination === path) return;

        if (CONFIG.oncePerTab) {
            try {
                sessionStorage.setItem("phssf_redirected", "1");
            } catch (_) {}
        }

        window.location.assign(destination);
    }

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", run, { once: true });
    } else {
        run();
    }
})();
