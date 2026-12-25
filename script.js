const firebaseConfig = {
        apiKey: "AIzaSyCMbIpdJ5Ah4_jl2V1lN6sILB5wmMdWaB4",
            authDomain: "christmas-c7cd9." + "firebaseapp.com",
                databaseURL: "https://" + "christmas-c7cd9-default-rtdb.asia-southeast1.firebasedatabase.app",
                    projectId: "christmas-c7cd9",
                        storageBucket: "christmas-c7cd9." + "firebasestorage.app",
                            messagingSenderId: "38291135953",
                                appId: "1:38291135953:web:dce21cf3b858114bd894f0"};
firebase.initializeApp(firebaseConfig);
const db = firebase.database().ref("musicalGifts");
const $ = (id) => document.getElementById(id);
const tree= $("treeStage"), countEl $("giftcount"), hint $("placeHint");
const startBtn = $("startPlacebuton"), cancel $("cancelPlaceButon");
