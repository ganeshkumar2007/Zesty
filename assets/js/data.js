/* Zesty — static data layer (no backend required) */
(function () {
  'use strict';

  const U = (id, w) => 'https://images.unsplash.com/' + id + '?auto=format&fit=crop&w=' + (w || 600) + '&q=85';

  /* Clean, food-themed SVG fallback used whenever a remote image cannot load */
  function placeholder(label) {
    const text = String(label || 'Zesty').replace(/[<>&"']/g, '').slice(0, 28);
    const svg = '<svg xmlns="http://www.w3.org/2000/svg" width="480" height="320" viewBox="0 0 480 320">' +
      '<rect width="480" height="320" fill="#FFF5EB"/>' +
      '<circle cx="240" cy="148" r="92" fill="#FFE3C7" stroke="#FC8019" stroke-width="3"/>' +
      '<circle cx="240" cy="148" r="70" fill="#FFFFFF" stroke="#FCD9B8" stroke-width="2"/>' +
      '<path d="M196 150c10-22 30-30 44-18 14-12 34-4 44 18-8 24-24 36-44 36s-36-12-44-36Z" fill="#FC8019" opacity=".85"/>' +
      '<circle cx="224" cy="142" r="6" fill="#FFF5EB"/><circle cx="252" cy="148" r="5" fill="#FFF5EB"/>' +
      '<text x="240" y="275" text-anchor="middle" font-family="Inter,Arial,sans-serif" font-size="17" font-weight="700" fill="#5E4633">' + text + '</text>' +
      '</svg>';
    return 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent(svg);
  }

  const LOCATIONS = [
    { id: 'trichy', name: 'Trichy, Tamil Nadu', area: 'Trichy', sub: 'Tamil Nadu, India' },
    { id: 'thillai-nagar', name: 'Thillai Nagar, Trichy', area: 'Thillai Nagar', sub: 'Central Trichy, Tamil Nadu' },
    { id: 'srirangam', name: 'Srirangam, Trichy', area: 'Srirangam', sub: 'Island Town, Tamil Nadu' },
    { id: 'woraiyur', name: 'Woraiyur, Trichy', area: 'Woraiyur', sub: 'North Trichy, Tamil Nadu' },
    { id: 'cantonment', name: 'Cantonment, Trichy', area: 'Cantonment', sub: 'Trichy, Tamil Nadu' }
  ];

  const CATEGORIES = [
    { id: 'biryani', name: 'Biryani', img: U('photo-1589302168068-964664d93dc0', 320), tag: 'Biryani' },
    { id: 'south-indian', name: 'South Indian', img: U('photo-1633945274405-b6c8069047b0', 320), tag: 'South Indian' },
    { id: 'dosa', name: 'Dosa', img: U('photo-1630383249896-424e482df921', 320), tag: 'Dosa' },
    { id: 'parotta', name: 'Parotta', img: U('photo-1601050690597-df0568f70950', 320), tag: 'Parotta' },
    { id: 'burgers', name: 'Burgers', img: U('photo-1568901346375-23c9450c58cd', 320), tag: 'Burgers' },
    { id: 'pizza', name: 'Pizza', img: U('photo-1565299624946-b28f40a0ae38', 320), tag: 'Pizza' },
    { id: 'chinese', name: 'Chinese', img: U('photo-1585032226651-759b368d7246', 320), tag: 'Chinese' },
    { id: 'cakes', name: 'Cakes', img: U('photo-1578985545062-69928b1d9587', 320), tag: 'Cakes' },
    { id: 'ice-cream', name: 'Ice Cream', img: U('photo-1563805042-7684c019e1cb', 320), tag: 'Ice Cream' },
    { id: 'juice', name: 'Juice', img: U('photo-1600271886742-f049cd451bba', 320), tag: 'Juice' }
  ];

  const COUPONS = [
    { code: 'WELCOME50', title: '₹50 OFF on your first order', desc: 'Valid on orders above ₹199', type: 'flat', value: 50, min: 199, tag: 'NEW USER' },
    { code: 'ZESTY100', title: 'Flat ₹100 OFF', desc: 'Valid on orders above ₹399', type: 'flat', value: 100, min: 399, tag: 'POPULAR' },
    { code: 'FREEDEL', title: 'Free Delivery', desc: 'Zero delivery fee on any order', type: 'delivery', value: 0, min: 0, tag: 'FREE' }
  ];

  /* Dish catalog — every dish maps to an accurate food photograph */
  const DISHES = {
    /* Biryani */
    hyderabadi_biryani: { name: 'Hyderabadi Chicken Dum Biryani', price: 289, veg: false, rating: 4.6, bestseller: true, img: U('photo-1589302168068-964664d93dc0'), desc: 'Long-grain basmati slow-cooked with tender chicken, saffron, fried onions and traditional Hyderabadi spices. Served with raita & salan.' },
    mutton_biryani: { name: 'Mutton Biryani', price: 369, veg: false, rating: 4.7, bestseller: true, img: U('photo-1589301760014-d929f3979dbc'), desc: 'Succulent slow-braised mutton layered with aromatic basmati rice, roasted whole spices and ghee. Served with onion raita.' },
    thalappakatti_biryani: { name: 'Thalappakatti Signature Mutton Biryani', price: 399, veg: false, rating: 4.8, bestseller: true, img: U('photo-1589302168068-964664d93dc0'), desc: 'The legendary Dindigul-style seeraga samba mutton biryani with freshly ground masala, curry leaves and a hint of cashew.' },
    veg_biryani: { name: 'Vegetable Dum Biryani', price: 219, veg: true, rating: 4.4, bestseller: false, img: U('photo-1512058564366-18510be2db19'), desc: 'Seasonal vegetables, paneer and basmati rice dum-cooked with mint, coriander and warm garam masala. Served with raita.' },
    egg_biryani: { name: 'Egg Biryani', price: 229, veg: false, rating: 4.3, bestseller: false, img: U('photo-1512058564366-18510be2db19'), desc: 'Spiced basmati rice tossed with boiled eggs, caramelised onions and fresh herbs.' },
    chicken_65_biryani: { name: 'Chicken 65 Biryani', price: 319, veg: false, rating: 4.5, bestseller: false, img: U('photo-1589301760014-d929f3979dbc'), desc: 'Fiery Chennai-style chicken 65 folded into fragrant biryani rice with curry leaf tempering.' },
    prawn_biryani: { name: 'Coastal Prawn Biryani', price: 389, veg: false, rating: 4.5, bestseller: false, img: U('photo-1589302168068-964664d93dc0'), desc: 'Fresh prawns marinated in coastal masala and layered with seeraga samba rice.' },

    /* South Indian / Dosa / Idli */
    masala_dosa: { name: 'Masala Dosa', price: 139, veg: true, rating: 4.7, bestseller: true, img: U('photo-1630383249896-424e482df921'), desc: 'Golden crisp fermented rice crepe filled with spiced potato masala. Served with coconut chutney, tomato chutney and sambar.' },
    ghee_roast_dosa: { name: 'Ghee Roast Dosa', price: 169, veg: true, rating: 4.6, bestseller: true, img: U('photo-1630383249896-424e482df921'), desc: 'Extra-crispy dosa toasted with pure cow ghee and filled with comforting potato masala.' },
    podi_dosa: { name: 'Podi Ghee Dosa', price: 159, veg: true, rating: 4.5, bestseller: false, img: U('photo-1630383249896-424e482df921'), desc: 'Crisp dosa dusted with house-made gunpowder podi and drizzled with aromatic ghee.' },
    idli_vada_combo: { name: 'Idli & Vada Combo', price: 119, veg: true, rating: 4.6, bestseller: true, img: U('photo-1668236543090-82eba5ee5976'), desc: 'Two pillowy soft steamed idlis and one crunchy medu vada with sambar and two chutneys.' },
    idli_sambar: { name: 'Steamed Idli (2 pcs)', price: 79, veg: true, rating: 4.5, bestseller: false, img: U('photo-1668236543090-82eba5ee5976'), desc: 'Soft, fluffy idlis steamed fresh and paired with aromatic lentil sambar and coconut chutney.' },
    rava_kesari_bath: { name: 'Rava Kesari Bath', price: 89, veg: true, rating: 4.4, bestseller: false, img: U('photo-1668236543090-82eba5ee5976'), desc: 'Sweet semolina halwa infused with saffron, cardamom and roasted cashews.' },
    south_indian_thali: { name: 'Traditional South Indian Meals', price: 199, veg: true, rating: 4.7, bestseller: true, img: U('photo-1633945274405-b6c8069047b0'), desc: 'Complete banana-leaf style meal with rice, sambar, rasam, poriyal, kootu, curd, pickle and papad.' },
    nonveg_thali: { name: 'Chettinad Non-Veg Meals', price: 279, veg: false, rating: 4.6, bestseller: true, img: U('photo-1633945274405-b6c8069047b0'), desc: 'South Indian meal with chicken Chettinad, egg curry, rice, sambar, rasam, curd and sides.' },

    /* Parotta / Breads / North Indian */
    malabar_parotta: { name: 'Malabar Parotta (2 pcs)', price: 99, veg: true, rating: 4.6, bestseller: true, img: U('photo-1601050690597-df0568f70950'), desc: 'Flaky, layered Kerala-style parotta griddle-roasted to a golden crisp. Served with salna.' },
    chicken_salna_parotta: { name: 'Parotta & Chicken Salna', price: 209, veg: false, rating: 4.7, bestseller: true, img: U('photo-1601050690597-df0568f70950'), desc: 'Two flaky parottas accompanied by rich, spicy Trichy-style chicken salna.' },
    veg_salna_parotta: { name: 'Parotta & Vegetable Salna', price: 169, veg: true, rating: 4.4, bestseller: false, img: U('photo-1601050690597-df0568f70950'), desc: 'Flaky parotta paired with a hearty vegetable salna simmered in roasted coconut masala.' },
    butter_naan: { name: 'Butter Garlic Naan', price: 79, veg: true, rating: 4.5, bestseller: true, img: U('photo-1601050690597-df0568f70950'), desc: 'Tandoor-baked leavened bread brushed with garlic butter and sprinkled with coriander.' },
    tandoori_roti: { name: 'Tandoori Roti', price: 45, veg: true, rating: 4.3, bestseller: false, img: U('photo-1601050690597-df0568f70950'), desc: 'Whole wheat flatbread baked in a clay tandoor, crisp outside and soft inside.' },
    lacha_parotta: { name: 'Lacha Parotta', price: 89, veg: true, rating: 4.4, bestseller: false, img: U('photo-1601050690597-df0568f70950'), desc: 'Multi-layered, buttery North Indian parotta served hot with raita.' },

    /* Starters / Curries */
    chicken_65: { name: 'Chicken 65', price: 249, veg: false, rating: 4.6, bestseller: true, img: U('photo-1626645738196-c2a7c87a8f58'), desc: 'Crispy deep-fried chicken tossed with curry leaves, green chillies and a punchy chilli-garlic masala.' },
    chettinad_chicken: { name: 'Chettinad Chicken Curry', price: 269, veg: false, rating: 4.7, bestseller: true, img: U('photo-1598515214211-89d3c73ae83b'), desc: 'Authentic Chettinad chicken simmered in freshly ground pepper, fennel, kalpasi and roasted coconut gravy.' },
    butter_chicken: { name: 'Butter Chicken', price: 299, veg: false, rating: 4.6, bestseller: true, img: U('photo-1603894584373-5ac82b2ae398'), desc: 'Tandoori chicken morsels in a silky tomato, cream and fenugreek gravy finished with butter.' },
    paneer_butter_masala: { name: 'Paneer Butter Masala', price: 239, veg: true, rating: 4.5, bestseller: true, img: U('photo-1631452180519-c014fe946bc7'), desc: 'Soft cottage cheese cubes in a velvety makhani gravy with cashew, tomato and kasuri methi.' },
    pepper_chicken: { name: 'Pepper Chicken Fry', price: 259, veg: false, rating: 4.5, bestseller: false, img: U('photo-1598515214211-89d3c73ae83b'), desc: 'Boneless chicken tossed with freshly crushed black pepper, shallots and curry leaves.' },
    veg_manchurian: { name: 'Veg Manchurian', price: 189, veg: true, rating: 4.3, bestseller: false, img: U('photo-1585032226651-759b368d7246'), desc: 'Crisp vegetable dumplings in a spicy Indo-Chinese soy and chilli sauce.' },
    samosa: { name: 'Samosa (2 pcs)', price: 69, veg: true, rating: 4.5, bestseller: true, img: U('photo-1601050690117-94f5f6fa8bd7'), desc: 'Golden flaky pastry stuffed with spiced potato and peas, served with mint chutney.' },
    fried_chicken: { name: 'Crispy Fried Chicken (2 pcs)', price: 199, veg: false, rating: 4.5, bestseller: true, img: U('photo-1626082927389-6cd097cdc6ec'), desc: 'Juicy bone-in chicken with a crunchy, seasoned golden crust.' },
    chicken_wings: { name: 'Smoky Chicken Wings (4 pcs)', price: 229, veg: false, rating: 4.4, bestseller: false, img: U('photo-1562967914-608f82629710'), desc: 'Tender wings glazed in a smoky pepper-barbeque marinade.' },
    french_fries: { name: 'Classic Salted Fries', price: 119, veg: true, rating: 4.4, bestseller: true, img: U('photo-1573080496219-bb080dd4f877'), desc: 'Golden, crisp potato fries sprinkled with sea salt. Served with tomato ketchup.' },
    per_per_fries: { name: 'Peri Peri Fries', price: 139, veg: true, rating: 4.5, bestseller: false, img: U('photo-1573080496219-bb080dd4f877'), desc: 'Crisp fries dusted with tangy peri peri spice and herbs.' },
    paneer_tikka: { name: 'Paneer Tikka', price: 219, veg: true, rating: 4.5, bestseller: false, img: U('photo-1631452180519-c014fe946bc7'), desc: 'Char-grilled marinated paneer cubes with peppers and onions, served with mint dip.' },

    /* Burgers */
    classic_burger: { name: 'Classic Cheese Burger', price: 179, veg: false, rating: 4.5, bestseller: true, img: U('photo-1568901346375-23c9450c58cd'), desc: 'Flame-grilled chicken patty, melted cheddar, crisp lettuce, tomato and house sauce in a toasted bun.' },
    crispy_chicken_burger: { name: 'Crispy Chicken Burger', price: 199, veg: false, rating: 4.6, bestseller: true, img: U('photo-1550547660-d9450f859349'), desc: 'Crunchy fried chicken fillet with pickles, slaw and spicy mayo in a soft brioche bun.' },
    double_cheese_burger: { name: 'Double Cheese Smash Burger', price: 249, veg: false, rating: 4.7, bestseller: true, img: U('photo-1571091718767-18b5b1457add'), desc: 'Two juicy smashed patties, double cheese, caramelised onions and signature sauce.' },
    veg_burger: { name: 'Veg Cheese Burger', price: 149, veg: true, rating: 4.3, bestseller: false, img: U('photo-1551782450-a2132b4ba21d'), desc: 'Crisp vegetable and cheese patty with lettuce, tomato and tangy mayo.' },
    spicy_paneer_burger: { name: 'Spicy Paneer Burger', price: 169, veg: true, rating: 4.4, bestseller: false, img: U('photo-1561758033-d89a9ad46330'), desc: 'Tandoori-spiced paneer patty with mint chutney and crunchy onions.' },
    chicken_zinger: { name: 'Zinger Chicken Burger', price: 209, veg: false, rating: 4.6, bestseller: true, img: U('photo-1550547660-d9450f859349'), desc: 'Extra-crispy spicy chicken fillet, iceberg lettuce and creamy mayo in a sesame bun.' },

    /* Pizza */
    margherita_pizza: { name: 'Classic Margherita Pizza', price: 229, veg: true, rating: 4.5, bestseller: true, img: U('photo-1574071318508-1cdbab80d002'), desc: 'Hand-tossed crust topped with San Marzano tomato sauce, fresh mozzarella and basil leaves.' },
    chicken_pepperoni_pizza: { name: 'Chicken Pepperoni Pizza', price: 329, veg: false, rating: 4.6, bestseller: true, img: U('photo-1565299624946-b28f40a0ae38'), desc: 'Loaded with spicy chicken pepperoni, mozzarella and oregano on a golden crust.' },
    farmhouse_pizza: { name: 'Farmhouse Veg Pizza', price: 279, veg: true, rating: 4.4, bestseller: false, img: U('photo-1513104890138-7c749659a591'), desc: 'Mushrooms, bell peppers, sweet corn, onions and black olives over melted mozzarella.' },
    chicken_tikka_pizza: { name: 'Chicken Tikka Pizza', price: 349, veg: false, rating: 4.6, bestseller: true, img: U('photo-1594007654729-407eedc4be65'), desc: 'Tandoori chicken tikka, red onions and capsicum with a smoky pizza sauce base.' },
    paneer_makhani_pizza: { name: 'Paneer Makhani Pizza', price: 319, veg: true, rating: 4.5, bestseller: false, img: U('photo-1574071318508-1cdbab80d002'), desc: 'Paneer cubes in makhani sauce, topped with mozzarella and a drizzle of cream.' },
    garlic_breadsticks: { name: 'Garlic Breadsticks (6 pcs)', price: 129, veg: true, rating: 4.4, bestseller: false, img: U('photo-1513104890138-7c749659a591'), desc: 'Warm, buttery breadsticks brushed with garlic herb butter; served with marinara dip.' },

    /* Chinese */
    hakka_noodles: { name: 'Chicken Hakka Noodles', price: 219, veg: false, rating: 4.4, bestseller: true, img: U('photo-1585032226651-759b368d7246'), desc: 'Wok-tossed noodles with shredded chicken, julienned vegetables, soy sauce and spring onions.' },
    veg_noodles: { name: 'Veg Hakka Noodles', price: 179, veg: true, rating: 4.2, bestseller: false, img: U('photo-1555126634-323283e090fa'), desc: 'Smoky wok-tossed noodles with cabbage, carrots, capsicum and soy sauce.' },
    chilli_chicken: { name: 'Chilli Chicken Dry', price: 269, veg: false, rating: 4.5, bestseller: true, img: U('photo-1626645738196-c2a7c87a8f58'), desc: 'Crispy chicken tossed in a fiery chilli-garlic glaze with spring onions and bell peppers.' },
    chicken_momos: { name: 'Steamed Chicken Momos (8 pcs)', price: 189, veg: false, rating: 4.5, bestseller: true, img: U('photo-1563245372-f21724e3856d'), desc: 'Juicy steamed dumplings filled with minced chicken and herbs, served with red chutney.' },
    veg_momos: { name: 'Steamed Veg Momos (8 pcs)', price: 159, veg: true, rating: 4.3, bestseller: false, img: U('photo-1563245372-f21724e3856d'), desc: 'Soft steamed dumplings packed with finely chopped seasonal vegetables.' },
    hot_and_sour_soup: { name: 'Hot & Sour Soup', price: 139, veg: true, rating: 4.2, bestseller: false, img: U('photo-1569718212165-3a8278d5f624'), desc: 'Piping hot, tangy broth loaded with mushrooms, tofu, bamboo shoots and pepper.' },
    fried_rice: { name: 'Chicken Fried Rice', price: 209, veg: false, rating: 4.3, bestseller: false, img: U('photo-1512058564366-18510be2db19'), desc: 'Wok-fried rice with chicken, egg, spring onions and light soy seasoning.' },

    /* Desserts / Cakes / Ice Cream */
    chocolate_truffle_cake: { name: 'Belgian Chocolate Truffle Cake', price: 249, veg: true, rating: 4.7, bestseller: true, img: U('photo-1578985545062-69928b1d9587'), desc: 'Rich, moist chocolate sponge layered with silky ganache and finished with chocolate curls.' },
    strawberry_cream_cake: { name: 'Strawberry Fresh Cream Cake', price: 229, veg: true, rating: 4.5, bestseller: false, img: U('photo-1565958011703-44f9829ba187'), desc: 'Vanilla sponge, whipped cream and fresh strawberries in a light, dreamy slice.' },
    gulab_jamun: { name: 'Gulab Jamun (2 pcs)', price: 89, veg: true, rating: 4.6, bestseller: true, img: U('photo-1551024506-0bccd828d307'), desc: 'Warm, soft milk dumplings soaked in cardamom-scented sugar syrup.' },
    chocolate_brownie: { name: 'Fudgy Chocolate Brownie', price: 139, veg: true, rating: 4.5, bestseller: false, img: U('photo-1578985545062-69928b1d9587'), desc: 'Dense, gooey dark chocolate brownie with a crackly top and walnut bits.' },
    vanilla_ice_cream: { name: 'Classic Vanilla Scoop', price: 99, veg: true, rating: 4.4, bestseller: false, img: U('photo-1563805042-7684c019e1cb'), desc: 'Creamy Madagascar vanilla bean ice cream, hand-churned fresh daily.' },
    chocolate_ice_cream: { name: 'Dark Chocolate Ice Cream', price: 119, veg: true, rating: 4.6, bestseller: true, img: U('photo-1497034825429-c343d7c6a68f'), desc: 'Intense dark chocolate ice cream with velvety texture and cocoa nibs.' },
    butterscotch_sundae: { name: 'Butterscotch Crunch Sundae', price: 149, veg: true, rating: 4.5, bestseller: true, img: U('photo-1488477181946-6428a0291777'), desc: 'Butterscotch ice cream layered with caramel sauce, roasted nuts and whipped cream.' },

    /* Beverages / Juice */
    fresh_orange_juice: { name: 'Fresh Orange Juice', price: 99, veg: true, rating: 4.6, bestseller: true, img: U('photo-1600271886742-f049cd451bba'), desc: '100% freshly squeezed Nagpur oranges, chilled and served without added sugar.' },
    mixed_fruit_juice: { name: 'Mixed Fruit Juice', price: 119, veg: true, rating: 4.4, bestseller: false, img: U('photo-1546173159-315724a31696'), desc: 'A refreshing blend of mango, pineapple, apple and orange, pressed to order.' },
    mango_smoothie: { name: 'Alphonso Mango Smoothie', price: 139, veg: true, rating: 4.7, bestseller: true, img: U('photo-1546173159-315724a31696'), desc: 'Thick and creamy smoothie made with ripe Alphonso mango and chilled curd.' },
    watermelon_juice: { name: 'Chilled Watermelon Juice', price: 89, veg: true, rating: 4.4, bestseller: false, img: U('photo-1600271886742-f049cd451bba'), desc: 'Freshly blended watermelon with a squeeze of lime and a pinch of black salt.' },
    masala_chai: { name: 'Masala Chai', price: 49, veg: true, rating: 4.6, bestseller: false, img: U('photo-1546173159-315724a31696'), desc: 'Assam tea brewed with ginger, cardamom, cloves and warm milk.' },
    cold_coffee: { name: 'Iced Mocha Cold Coffee', price: 139, veg: true, rating: 4.5, bestseller: true, img: U('photo-1497034825429-c343d7c6a68f'), desc: 'Bold espresso blended with chocolate, milk and ice, topped with cream.' },
    buttermilk: { name: 'Spiced Buttermilk (Neer Mor)', price: 59, veg: true, rating: 4.5, bestseller: false, img: U('photo-1546173159-315724a31696'), desc: 'Cool, refreshing South Indian buttermilk tempered with curry leaves, ginger and mustard.' }
  };

  const RESTAURANTS = [
    {
      id: 'kannappa-chettinad', name: 'Kannappa Chettinad Mess', chain: true,
      cuisines: ['Chettinad', 'Biryani', 'South Indian'], locality: 'Thillai Nagar',
      rating: 4.5, ratingCount: '4.2K', deliveryTime: 28, costForTwo: 250, pureVeg: false,
      offer: '50% OFF up to ₹100', image: U('photo-1589302168068-964664d93dc0', 800),
      address: 'No. 12, 1st Cross, Thillai Nagar, Trichy 620018',
      coupons: ['WELCOME50', 'ZESTY100', 'FREEDEL'],
      menu: [
        { title: 'Recommended', items: ['thalappakatti_biryani', 'chettinad_chicken', 'malabar_parotta', 'chicken_65'] },
        { title: 'Biryani', items: ['thalappakatti_biryani', 'hyderabadi_biryani', 'mutton_biryani', 'veg_biryani', 'egg_biryani'] },
        { title: 'Starters', items: ['chicken_65', 'pepper_chicken', 'samosa'] },
        { title: 'Breads', items: ['malabar_parotta', 'butter_naan', 'tandoori_roti'] },
        { title: 'Desserts', items: ['gulab_jamun'] },
        { title: 'Beverages', items: ['buttermilk', 'fresh_orange_juice', 'masala_chai'] }
      ]
    },
    {
      id: 'sangeetha-veg', name: 'Sangeetha Veg Restaurant', chain: true,
      cuisines: ['South Indian', 'Dosa', 'Veg'], locality: 'Srirangam',
      rating: 4.4, ratingCount: '6.8K', deliveryTime: 22, costForTwo: 200, pureVeg: true,
      offer: 'ITEMS AT ₹99', image: U('photo-1630383249896-424e482df921', 800),
      address: 'No. 45, Gandhi Road, Srirangam, Trichy 620006',
      coupons: ['WELCOME50', 'FREEDEL'],
      menu: [
        { title: 'Recommended', items: ['masala_dosa', 'idli_vada_combo', 'south_indian_thali', 'rava_kesari_bath'] },
        { title: 'Dosa & Idli', items: ['masala_dosa', 'ghee_roast_dosa', 'podi_dosa', 'idli_vada_combo', 'idli_sambar'] },
        { title: 'Meals', items: ['south_indian_thali', 'rava_kesari_bath'] },
        { title: 'Starters', items: ['samosa', 'paneer_tikka'] },
        { title: 'Desserts', items: ['gulab_jamun', 'vanilla_ice_cream'] },
        { title: 'Beverages', items: ['masala_chai', 'buttermilk', 'fresh_orange_juice'] }
      ]
    },
    {
      id: 'banana-leaf', name: 'Banana Leaf', chain: true,
      cuisines: ['South Indian', 'Dosa', 'Biryani'], locality: 'Thillai Nagar',
      rating: 4.6, ratingCount: '3.1K', deliveryTime: 30, costForTwo: 300, pureVeg: false,
      offer: '20% OFF up to ₹80', image: U('photo-1633945274405-b6c8069047b0', 800),
      address: '2nd Floor, 18, 11th Cross, Thillai Nagar, Trichy 620018',
      coupons: ['WELCOME50', 'ZESTY100', 'FREEDEL'],
      menu: [
        { title: 'Recommended', items: ['nonveg_thali', 'masala_dosa', 'hyderabadi_biryani', 'chettinad_chicken'] },
        { title: 'Dosa', items: ['masala_dosa', 'ghee_roast_dosa', 'podi_dosa'] },
        { title: 'Biryani', items: ['hyderabadi_biryani', 'mutton_biryani', 'veg_biryani'] },
        { title: 'Meals', items: ['south_indian_thali', 'nonveg_thali'] },
        { title: 'Starters', items: ['chicken_65', 'samosa'] },
        { title: 'Desserts & Drinks', items: ['gulab_jamun', 'buttermilk', 'fresh_orange_juice'] }
      ]
    },
    {
      id: 'thalappakatti', name: 'Dindigul Thalappakatti', chain: true,
      cuisines: ['Biryani', 'Chettinad', 'Mutton'], locality: 'Woraiyur',
      rating: 4.7, ratingCount: '9.4K', deliveryTime: 35, costForTwo: 350, pureVeg: false,
      offer: 'FLAT ₹100 OFF', image: U('photo-1589301760014-d929f3979dbc', 800),
      address: 'No. 8, Sastri Road, Woraiyur, Trichy 620003',
      coupons: ['ZESTY100', 'WELCOME50', 'FREEDEL'],
      menu: [
        { title: 'Recommended', items: ['thalappakatti_biryani', 'chicken_65', 'mutton_biryani', 'pepper_chicken'] },
        { title: 'Biryani', items: ['thalappakatti_biryani', 'mutton_biryani', 'hyderabadi_biryani', 'chicken_65_biryani', 'prawn_biryani', 'veg_biryani'] },
        { title: 'Starters', items: ['chicken_65', 'pepper_chicken', 'chettinad_chicken'] },
        { title: 'Breads', items: ['malabar_parotta', 'tandoori_roti'] },
        { title: 'Desserts', items: ['gulab_jamun', 'chocolate_brownie'] },
        { title: 'Beverages', items: ['buttermilk', 'fresh_orange_juice'] }
      ]
    },
    {
      id: 'dominos', name: "Domino's Pizza", chain: true,
      cuisines: ['Pizza', 'Italian', 'Fast Food'], locality: 'Cantonment',
      rating: 4.3, ratingCount: '12.5K', deliveryTime: 25, costForTwo: 400, pureVeg: false,
      offer: '50% OFF up to ₹100', image: U('photo-1565299624946-b28f40a0ae38', 800),
      address: 'No. 22, Dindigul Road, Cantonment, Trichy 620001',
      coupons: ['WELCOME50', 'ZESTY100', 'FREEDEL'],
      menu: [
        { title: 'Recommended', items: ['chicken_pepperoni_pizza', 'margherita_pizza', 'garlic_breadsticks', 'chicken_tikka_pizza'] },
        { title: 'Pizzas', items: ['margherita_pizza', 'farmhouse_pizza', 'chicken_pepperoni_pizza', 'chicken_tikka_pizza', 'paneer_makhani_pizza'] },
        { title: 'Sides', items: ['garlic_breadsticks', 'french_fries', 'per_per_fries'] },
        { title: 'Desserts', items: ['chocolate_brownie', 'vanilla_ice_cream'] },
        { title: 'Beverages', items: ['cold_coffee', 'fresh_orange_juice'] }
      ]
    },
    {
      id: 'kfc', name: 'KFC', chain: true,
      cuisines: ['Burgers', 'Fried Chicken', 'Fast Food'], locality: 'Thillai Nagar',
      rating: 4.2, ratingCount: '8.7K', deliveryTime: 20, costForTwo: 350, pureVeg: false,
      offer: 'ITEMS AT ₹129', image: U('photo-1626082927389-6cd097cdc6ec', 800),
      address: 'Ground Floor, 5, 6th Cross, Thillai Nagar, Trichy 620018',
      coupons: ['WELCOME50', 'ZESTY100', 'FREEDEL'],
      menu: [
        { title: 'Recommended', items: ['chicken_zinger', 'fried_chicken', 'chicken_wings', 'per_per_fries'] },
        { title: 'Burgers', items: ['chicken_zinger', 'crispy_chicken_burger', 'classic_burger', 'veg_burger'] },
        { title: 'Chicken Buckets & Sides', items: ['fried_chicken', 'chicken_wings', 'french_fries', 'per_per_fries'] },
        { title: 'Desserts', items: ['chocolate_ice_cream', 'chocolate_brownie'] },
        { title: 'Beverages', items: ['cold_coffee', 'fresh_orange_juice'] }
      ]
    },
    {
      id: 'mcdonalds', name: "McDonald's", chain: true,
      cuisines: ['Burgers', 'Fast Food', 'Desserts'], locality: 'Srirangam',
      rating: 4.4, ratingCount: '7.3K', deliveryTime: 18, costForTwo: 250, pureVeg: false,
      offer: 'FLAT ₹75 OFF', image: U('photo-1568901346375-23c9450c58cd', 800),
      address: 'No. 3, NH-45 Bypass, Srirangam, Trichy 620006',
      coupons: ['WELCOME50', 'FREEDEL'],
      menu: [
        { title: 'Recommended', items: ['double_cheese_burger', 'classic_burger', 'french_fries', 'chocolate_ice_cream'] },
        { title: 'Burgers', items: ['classic_burger', 'double_cheese_burger', 'crispy_chicken_burger', 'veg_burger', 'spicy_paneer_burger'] },
        { title: 'Sides', items: ['french_fries', 'per_per_fries', 'chicken_wings'] },
        { title: 'Desserts', items: ['chocolate_ice_cream', 'vanilla_ice_cream', 'butterscotch_sundae'] },
        { title: 'Beverages', items: ['cold_coffee', 'fresh_orange_juice'] }
      ]
    },
    {
      id: 'wok-this-way', name: 'Wok This Way', chain: true,
      cuisines: ['Chinese', 'Asian', 'Momos'], locality: 'Cantonment',
      rating: 4.1, ratingCount: '2.6K', deliveryTime: 32, costForTwo: 300, pureVeg: false,
      offer: '30% OFF up to ₹100', image: U('photo-1585032226651-759b368d7246', 800),
      address: 'No. 14, Dindigul Road, Cantonment, Trichy 620001',
      coupons: ['WELCOME50', 'ZESTY100', 'FREEDEL'],
      menu: [
        { title: 'Recommended', items: ['hakka_noodles', 'chilli_chicken', 'chicken_momos', 'fried_rice'] },
        { title: 'Starters', items: ['chicken_momos', 'veg_momos', 'chilli_chicken', 'veg_manchurian'] },
        { title: 'Noodles & Rice', items: ['hakka_noodles', 'veg_noodles', 'fried_rice'] },
        { title: 'Soups', items: ['hot_and_sour_soup'] },
        { title: 'Beverages', items: ['cold_coffee', 'fresh_orange_juice'] }
      ]
    },
    {
      id: 'adyar-ananda-bhavan', name: 'Adyar Ananda Bhavan', chain: false,
      cuisines: ['South Indian', 'Dosa', 'Sweets', 'Juice'], locality: 'Thillai Nagar',
      rating: 4.5, ratingCount: '5.1K', deliveryTime: 24, costForTwo: 200, pureVeg: true,
      offer: 'ITEMS AT ₹89', image: U('photo-1668236543090-82eba5ee5976', 800),
      address: 'No. 27, 8th Cross, Thillai Nagar, Trichy 620018',
      coupons: ['WELCOME50', 'FREEDEL'],
      menu: [
        { title: 'Recommended', items: ['masala_dosa', 'idli_sambar', 'south_indian_thali', 'samosa'] },
        { title: 'Dosa & Idli', items: ['masala_dosa', 'ghee_roast_dosa', 'idli_sambar', 'idli_vada_combo'] },
        { title: 'Starters', items: ['samosa', 'paneer_tikka', 'veg_manchurian'] },
        { title: 'Meals', items: ['south_indian_thali'] },
        { title: 'Desserts', items: ['gulab_jamun', 'vanilla_ice_cream'] },
        { title: 'Beverages', items: ['fresh_orange_juice', 'mixed_fruit_juice', 'masala_chai', 'buttermilk'] }
      ]
    },
    {
      id: 'sri-venkateswara', name: 'Hotel Sri Venkateswara', chain: false,
      cuisines: ['Parotta', 'Biryani', 'North Indian'], locality: 'Woraiyur',
      rating: 4.3, ratingCount: '3.9K', deliveryTime: 26, costForTwo: 250, pureVeg: false,
      offer: '20% OFF up to ₹60', image: U('photo-1601050690597-df0568f70950', 800),
      address: 'No. 61, Trichy–Karur Main Road, Woraiyur, Trichy 620003',
      coupons: ['WELCOME50', 'FREEDEL'],
      menu: [
        { title: 'Recommended', items: ['chicken_salna_parotta', 'mutton_biryani', 'butter_chicken', 'butter_naan'] },
        { title: 'Biryani', items: ['hyderabadi_biryani', 'mutton_biryani', 'veg_biryani', 'egg_biryani'] },
        { title: 'Parotta & Breads', items: ['malabar_parotta', 'chicken_salna_parotta', 'veg_salna_parotta', 'butter_naan', 'lacha_parotta', 'tandoori_roti'] },
        { title: 'Curries & Starters', items: ['butter_chicken', 'paneer_butter_masala', 'chicken_65', 'samosa'] },
        { title: 'Desserts', items: ['gulab_jamun'] },
        { title: 'Beverages', items: ['buttermilk', 'masala_chai'] }
      ]
    },
    {
      id: 'bake-and-frost', name: 'Bake & Frost', chain: false,
      cuisines: ['Cakes', 'Desserts', 'Ice Cream'], locality: 'Srirangam',
      rating: 4.6, ratingCount: '1.8K', deliveryTime: 28, costForTwo: 300, pureVeg: true,
      offer: 'FLAT ₹100 OFF', image: U('photo-1578985545062-69928b1d9587', 800),
      address: 'No. 19, Gandhi Road, Srirangam, Trichy 620006',
      coupons: ['WELCOME50', 'ZESTY100'],
      menu: [
        { title: 'Recommended', items: ['chocolate_truffle_cake', 'butterscotch_sundae', 'strawberry_cream_cake', 'chocolate_brownie'] },
        { title: 'Cakes', items: ['chocolate_truffle_cake', 'strawberry_cream_cake', 'chocolate_brownie'] },
        { title: 'Ice Cream & Sundaes', items: ['vanilla_ice_cream', 'chocolate_ice_cream', 'butterscotch_sundae'] },
        { title: 'Beverages', items: ['cold_coffee', 'mango_smoothie'] }
      ]
    },
    {
      id: 'fresh-press', name: 'Fresh Press Juice Bar', chain: false,
      cuisines: ['Juice', 'Healthy', 'Beverages'], locality: 'Cantonment',
      rating: 4.4, ratingCount: '1.2K', deliveryTime: 15, costForTwo: 150, pureVeg: true,
      offer: 'BUY 1 GET 1', image: U('photo-1600271886742-f049cd451bba', 800),
      address: 'No. 7, Dindigul Road, Cantonment, Trichy 620001',
      coupons: ['WELCOME50', 'FREEDEL'],
      menu: [
        { title: 'Recommended', items: ['fresh_orange_juice', 'mango_smoothie', 'mixed_fruit_juice', 'watermelon_juice'] },
        { title: 'Fresh Juices', items: ['fresh_orange_juice', 'mixed_fruit_juice', 'watermelon_juice'] },
        { title: 'Smoothies', items: ['mango_smoothie', 'buttermilk'] },
        { title: 'Snacks', items: ['samosa', 'chocolate_brownie'] }
      ]
    }
  ];

  const DEFAULT_ADDRESSES = [
    { id: 'addr-home', tag: 'Home', line1: '42, Lakshmi Nagar, 2nd Street', landmark: 'Near Sri Rangam Temple Road', locality: 'Thillai Nagar, Trichy 620018', phone: '+91 98765 43210' },
    { id: 'addr-work', tag: 'Work', line1: '3rd Floor, Tech Park, Dindigul Road', landmark: 'Opposite Central Bus Stand', locality: 'Cantonment, Trichy 620001', phone: '+91 98765 43210' }
  ];

  const DEMO_USER = { name: 'Ananya Sharma', phone: '+91 98765 43210', email: 'ananya.sharma@email.com' };
  const PARTNER = { name: 'Karthik Raja', rating: 4.8, deliveries: '2,340+', avatar: U('photo-1507003211169-0a1dd7228f2d', 240) };

  window.ZESTY_DATA = { U, placeholder, LOCATIONS, CATEGORIES, COUPONS, DISHES, RESTAURANTS, DEFAULT_ADDRESSES, DEMO_USER, PARTNER };
})();
