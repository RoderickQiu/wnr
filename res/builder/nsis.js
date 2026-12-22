const builder = require('electron-builder')
const Platform = builder.Platform

require("./env_commit")

const config = {
    "electronFuses": require("./fuses"),
    "directories": {
        "output": "packaged/"
    },
    "win": {
        "asarUnpack": [
            "./node_modules/node-notifier/vendor/**",
            "./res/icons/**"
        ],
        "target": [
            {
                "target": "nsis",
                "arch": ["x64", "arm64"]
            }
        ],
        "icon": "res/icons/iconWin.ico",
        "files": [
            "**/*",
            //! to exclude
            "!res/icons/*Mac*",
            "!res/icons/*.psd",
            "!designs/**",
            "!./node_modules/node-notifier/vendor/snoreToast/**",
            "!./node_modules/node-notifier/vendor/mac.noindex/**"
        ]
    },
    "nsis": {
        "installerLanguages": [
            "en-US",
            "zh-CN",
            "zh-TW",
            "ko-KR",
            // NSIS ships one generic Arabic MUI translation under the ar-SA LCID.
            // Other regional LCIDs leave uninstall strings undefined and fail
            // because electron-builder treats makensis warnings as errors.
            "ar-SA",
            "fr-FR",
            "vi-VN",
            "es-ES",
            "pt-BR"
        ],
        "guid": "B5BF1EA0-B474-40D3-B31E-6AD92477CCAF",
        "license": "LICENSE",
        "oneClick": false,
        "installerSidebar": "res/builder/nsisResources/installerSidebar.bmp",
        "artifactName": "${productName}-${version}-Setup-${arch}.${ext}",
        "allowToChangeInstallationDirectory": true
    },
    "publish": null
}

builder.build({
    targets: Platform.WINDOWS.createTarget(),
    config,
})
    .then(m => {
        console.log("Done!")
    })
    .catch(e => {
        console.error(e)
        process.exitCode = 1 // so CI fails instead of passing with no build
    })
