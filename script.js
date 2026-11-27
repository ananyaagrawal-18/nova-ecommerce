const products = [
  {id:1,name:"Sunday Ceramic Mug",category:"Home",price:699,oldPrice:899,tag:"BESTSELLER",rating:4.9,reviews:128,image:"https://images.unsplash.com/photo-1514228742587-6b1558facja?auto=format&fit=crop&w=800&q=85"},
  {id:2,name:"The Everyday Tote",category:"Accessories",price:899,oldPrice:1199,tag:"JUST IN",rating:4.8,reviews:94,image:"https://images.unsplash.com/photo-1590874103328-eac38a683ce7?auto=format&fit=crop&w=800&q=85"},
  {id:3,name:"Cloud Nine Headphones",category:"Tech",price:2499,oldPrice:2999,tag:"NOVA PICK",rating:4.9,reviews:216,image:"https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=800&q=85"},
  {id:4,name:"Soft Glow Table Lamp",category:"Home",price:1899,oldPrice:2299,tag:"LIMITED",rating:4.7,reviews:76,image:"https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=800&q=85"},
  {id:5,name:"Weekend Water Bottle",category:"Lifestyle",price:799,oldPrice:999,tag:"EVERYDAY FAVE",rating:4.8,reviews:183,image:"https://images.unsplash.com/photo-1602143407151-7111542de6e8?auto=format&fit=crop&w=800&q=85"},
  {id:6,name:"Pocket Film Camera",category:"Tech",price:3299,oldPrice:3799,tag:"NEW ARRIVAL",rating:4.6,reviews:61,image:"https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&w=800&q=85"}
];
// Replace any image URL above if your browser/network does not load it; product functionality is fully local.
let activeCategory = "All", showWishlist = false;
let cart = JSON.parse(localStorage.getItem("novaCart") || "[]");
let wishlist = JSON.parse(localStorage.getItem("novaWishlist") || "[]");
const $ = id => document.getElementById(id);
const money = n => "₹" + n.toLocaleString("en-IN");
const grid = $("productGrid");

function renderProducts(){
  let list = products.filter(p => (activeCategory==="All" || p.category===activeCategory) &&
    (!showWishlist || wishlist.includes(p.id)) &&
    (p.name.toLowerCase().includes($("searchInput").value.toLowerCase()) || p.category.toLowerCase().includes($("searchInput").value.toLowerCase())));
  const sort = $("sortSelect").value;
  if(sort==="low") list.sort((a,b)=>a.price-b.price);
  if(sort==="high") list.sort((a,b)=>b.price-a.price);
  if(sort==="rating") list.sort((a,b)=>b.rating-a.rating);
  $("resultCount").textContent = `${list.length} lovely find${list.length===1?"":"s"}`;
  $("clearFilters").classList.toggle("show",activeCategory!=="All" || showWishlist || $("searchInput").value!=="");
  grid.innerHTML = list.length ? list.map(p=>`
    <article class="product-card">
      <div class="product-image"><img src="${p.image}" alt="${p.name}" loading="lazy" onerror="this.src='https://images.unsplash.com/photo-1490312278390-ab64016e0aa9?auto=format&fit=crop&w=800&q=80'">
        <span class="product-tag">${p.tag}</span>
        <button class="heart-btn ${wishlist.includes(p.id)?"saved":""}" onclick="toggleWishlist(${p.id})" aria-label="Save ${p.name}">${wishlist.includes(p.id)?"♥":"♡"}</button>
        <button class="quick-add" onclick="addToCart(${p.id})">ADD TO BAG — ${money(p.price)}</button>
      </div>
      <div class="product-info"><div><p class="product-name">${p.name}</p><p class="product-category">${p.category}</p><div class="rating"><b>★</b> ${p.rating} <span>(${p.reviews} reviews)</span></div></div><div class="product-price">${money(p.price)}</div></div>
    </article>`).join("") : `<div class="empty-state"><h3>No finds just yet.</h3><p>Try another search or clear your filters.</p></div>`;
}
function save(){localStorage.setItem("novaCart",JSON.stringify(cart));localStorage.setItem("novaWishlist",JSON.stringify(wishlist));}
function toast(message){$("toast").textContent=message;$("toast").classList.add("show");clearTimeout(window.toastTimer);window.toastTimer=setTimeout(()=>$("toast").classList.remove("show"),2200);}
function toggleWishlist(id){wishlist=wishlist.includes(id)?wishlist.filter(x=>x!==id):[...wishlist,id];save();renderProducts();toast(wishlist.includes(id)?"Saved to your wishlist":"Removed from saved items");}
function addToCart(id){const item=cart.find(x=>x.id===id);if(item)item.qty++;else cart.push({id,qty:1});save();renderCart();toast("Added to your bag");}
function changeQty(id,amount){const item=cart.find(x=>x.id===id);if(!item)return;item.qty+=amount;if(item.qty<=0)cart=cart.filter(x=>x.id!==id);save();renderCart();}
function removeItem(id){cart=cart.filter(x=>x.id!==id);save();renderCart();}
function renderCart(){
  const count=cart.reduce((s,x)=>s+x.qty,0), total=cart.reduce((s,x)=>s+products.find(p=>p.id===x.id).price*x.qty,0);
  $("cartCount").textContent=count;$("drawerCount").textContent=`(${count})`;$("subtotal").textContent=money(total);
  $("cartItems").innerHTML=cart.length?cart.map(x=>{const p=products.find(p=>p.id===x.id);return `<div class="cart-item"><img src="${p.image}" alt="${p.name}"><div><h4>${p.name}</h4><p>${money(p.price)}</p><div class="quantity"><button onclick="changeQty(${p.id},-1)">−</button><span>${x.qty}</span><button onclick="changeQty(${p.id},1)">+</button></div></div><div><div class="item-price">${money(p.price*x.qty)}</div><button class="remove-item" onclick="removeItem(${p.id})">Remove</button></div></div>`}).join(""):`<div class="cart-empty"><strong>Your bag feels lonely.</strong>Find something lovely to fill it with.<br><br><button class="text-link" onclick="closeCart()">Explore the collection ↗</button></div>`;
  const remaining=Math.max(0,1999-total);$("shippingCopy").textContent=remaining?`You're ${money(remaining)} away from free shipping`:"You've unlocked free shipping!";$("shippingProgress").style.width=Math.min(100,total/1999*100)+"%";
}
function openCart(){$("cartDrawer").classList.add("open");$("overlay").classList.add("show");document.body.style.overflow="hidden";}
function closeCart(){$("cartDrawer").classList.remove("open");$("overlay").classList.remove("show");document.body.style.overflow="";}
$("openCart").addEventListener("click",openCart);$("closeCart").addEventListener("click",closeCart);$("continueShopping").addEventListener("click",closeCart);$("overlay").addEventListener("click",closeCart);
$("searchInput").addEventListener("input",renderProducts);
$("filters").addEventListener("click",e=>{const btn=e.target.closest("[data-category]");if(!btn)return;activeCategory=btn.dataset.category;showWishlist=false;document.querySelectorAll(".filter-btn").forEach(b=>b.classList.toggle("active",b===btn));renderProducts();});
$("sortSelect").addEventListener("change",renderProducts);
$("wishlistFilter").addEventListener("click",()=>{showWishlist=!showWishlist;activeCategory="All";document.querySelectorAll(".filter-btn").forEach(b=>b.classList.toggle("active",b.dataset.category==="All"));renderProducts();$("shop").scrollIntoView({behavior:"smooth"});});
$("clearFilters").addEventListener("click",()=>{activeCategory="All";showWishlist=false;$("searchInput").value="";$("sortSelect").value="featured";document.querySelectorAll(".filter-btn").forEach(b=>b.classList.toggle("active",b.dataset.category==="All"));renderProducts();});
$("checkoutBtn").addEventListener("click",()=>{if(!cart.length){toast("Your bag is empty");return;}toast("Demo checkout — your cart is saved!");});
$("newsletterForm").addEventListener("submit",e=>{e.preventDefault();$("newsletterMessage").textContent="You're on the list — welcome to NOVA!";$("emailInput").value="";});
$("menuToggle").addEventListener("click",()=>$("main-nav"));
$("menuToggle").addEventListener("click",()=>document.querySelector(".main-nav").classList.toggle("show"));
document.querySelectorAll(".main-nav a").forEach(a=>a.addEventListener("click",()=>document.querySelector(".main-nav").classList.remove("show")));
renderProducts();renderCart();