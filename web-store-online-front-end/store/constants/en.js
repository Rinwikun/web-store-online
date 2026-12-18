// constants/en.js
if (window.CURRENT_LANGUAGE === "en") {
    window.LOCALIZATION_DATA = {
        title: window.NAME_STORE_LOCAL,
        user: {
            topbar: {
                pagezero: "Home page",
                pageone: "Storage",
                pagetwo: "Purifier",
                pagethree: "Comfort",
                pagefour: "Home Electronics",
                pagefive: "Kitchen",
                pagesix: "Bathroom"
            },
            page: {
                storage: {
                    title: "Storage & Organization",
                    breadcrumb: "Storage",
                    desc: "Optimize your living space with a collection of container boxes, stacking shelves and premium household organizing equipment.",
                    bg: "https://i.pinimg.com/1200x/af/08/f9/af08f974b61360bbbcd85b5288b17808.jpg"
                },
                purifier: {
                    title: "Purifier",
                    breadcrumb: "Purifier",
                    desc: "Find a complete collection of premium quality household cleaning equipment to create a clean, healthy and calming residential atmosphere.",
                    bg: "",
                },
                comfort: {
                    title: "Comfort",
                    breadcrumb: "Comfort",
                    desc: "Bring calm to every corner of the home with a selection of high-quality furniture and electronics designed for durability and a minimalist aesthetic.",
                    bg: "https://lh3.googleusercontent.com/aida-public/AB6AXuC1FDEqfFFNX--g2kONy8XNBL470omYEykzSkiEBm6MwRV_BRaMonZB_IyjTgYHnRO0wU0uvjbAQDRp318l_WGPl3bX7YBy1XRdsURJ4z64wf8MlC1dFr7FFf32g3q5h99EHstou7dMkx77NEQRvlZ5ycTq1HpzNynyrVH4fMH6eTfGrQutHpRLeYPUtuoAvuw9Gith8kHe1BdWXRT0reCnbe0CebDYtR-ssE3TZcEfyBNY-qmOO-B2Nw",
                },
                electronics : {
                    title: "Home Electronics",
                    breadcrumb: "Electronic",
                    desc: "A collection of modern and energy efficient household appliances to make your family's daily routine easier.",
                    bg: "https://i.pinimg.com/1200x/69/6c/b6/696cb6b21854c0e8f49412ae633da596.jpg",
                },
                kitchen: {
                    title: "Kitchen Essentials",
                    breadcrumb: "Kitchen",
                    desc: "Discover high-quality kitchen utilities designed for maximum durability and space efficiency.",
                    bg: "https://i.pinimg.com/736x/a2/5a/af/a25aafa507bae2862f5e38f34aa52e3c.jpg",
                },
                bathroom: {
                    title: "Bathroom Accessories",
                    breadcrumb: "Bathroom",
                    desc: "Find pristine cleanliness and organization solutions with modern non-drill holders and rust-proof shelving.",
                    bg: "https://i.pinimg.com/736x/f4/05/fe/f405fed266dd3a3a50386c4472b83377.jpg",
                },
            },
            loginregister: {
                rth:"Return to Home",
                login: {
                    titlelogin: "Welcome back",
                    desklogin: "Please log in to your account to continue shopping for household needs." ,
                    inputemailno: "Email or cellphone number",
                    placeholderinput: "example@gmail.com",
                    inputpassword: "Password",
                    placeholderinputpassword: "Enter Password",
                    forget: "Forgot Password?",
                    buttoncheck: "Remember me on this device",
                    buttonenter: "Login Now",
                    or: "Or sign in with",
                    google: "Google"

                },
                register: {
                    titleregister: "Create a New Account",
                    deskregister: "Join " + window.NAME_STORE_LOCAL + " for easy shopping for kitchen equipment, cleaning and more.",
                    fullname: "Full Name",
                    placeholdername: "According to ID card",
                    no: "WhatsApp number or number you can contact",
                    placeholderinputno: "812xxxxxx",
                    address: "Complete Address",
                    placeholderaddress: "Street Name, House Number, RT/RW",
                    subdistrict: "Subdistrict",
                    email: "Email",
                    placeholderemail: "example@gmail.com",
                    password: "Password",
                    inputpassword: "Minimum 8 characters",
                    deskripsi2: "By registering, you agree to the Terms & Conditions and Privacy Policy of " + window.NAME_STORE_LOCAL + ".",
                    enterregister: "Register Account"
                },
                subdistrict: {
                    selectionsubdistrict: "Select District",
                    subdistrict1:"Kebon Jeruk District",
                    subdistrict2:"Palmera District",
                    subdistrict3:"Grogol Petamburan District",
                    subdistrict4:"Kembangan District",
                    else: "Other..."
                }
            },
            footer: {
                deskappname: "Curated furniture and household equipment shopping platform with minimalist design and premium quality.",
                cardtitle: {
                    card1: "Shopping",
                    card2: "Service",
                    card3: "About Us",
                },
                card1: {
                    cardmini1: "All Products",
                    cardmini2: "Latest Catalog",
                    cardmini3: "Special Promotion",
                    cardmini4: "Store Location",
                },
                card2: {
                    cardmini1: "Track Orders",
                    cardmini2: "Return Policy",
                    cardmini3: "FAQ",
                    cardmini4: "Contact us",
                },
                card3: {
                    cardmini1: "Vision and mission",
                    cardmini2: "Career",
                    cardmini3: "Inspiration Blog",
                    cardmini4: "Membership",
                },
                legallinks: {
                    legallinkTC: "Terms & Conditions",
                    legallinkPP: "Privacy Policy",
                }
                
            }  
        }
        
    }

    // Satukan dengan konfigurasi appName
    window.UI_STRINGS = {
        ...window.LOCALIZATION_DATA,
        appName: window.NAME_STORE_LOCAL
    };
}