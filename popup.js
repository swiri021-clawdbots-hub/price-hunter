document.addEventListener('DOMContentLoaded', function() {
  // 1. Get the current active tab
  chrome.tabs.query({active: true, currentWindow: true}, function(tabs) {
    var currentTab = tabs[0];
    
    // Check if we are on Amazon
    if (currentTab.url.includes("amazon.")) {
      // Execute script to get product title from the page content
      chrome.scripting.executeScript({
        target: {tabId: currentTab.id},
        function: getAmazonTitle
      }, (results) => {
        if (results && results[0] && results[0].result) {
          const rawTitle = results[0].result;
          const cleanTitle = cleanProductTitle(rawTitle);
          
          document.getElementById('product-title').textContent = cleanTitle;
          
          // Setup buttons
          setupButtons(cleanTitle);
        } else {
          document.getElementById('product-title').textContent = "Could not find product title.";
        }
      });
    } else {
      document.getElementById('product-title').textContent = "Not an Amazon page.";
    }
  });
});

// Function injected into the page to grab title
function getAmazonTitle() {
  // Try multiple selectors just in case
  const titleEl = document.getElementById('productTitle') || 
                  document.querySelector('h1');
  return titleEl ? titleEl.innerText.trim() : null;
}

// Helper to clean up messy Amazon titles
function cleanProductTitle(title) {
  // Take first 10 words to avoid overly long search queries
  return title.split(' ').slice(0, 10).join(' ');
}

function setupButtons(query) {
  const encodedQuery = encodeURIComponent(query);
  
  // eBay Search
  document.getElementById('btn-ebay').addEventListener('click', () => {
    // Add affiliate ID here later: &mkcid=...
    const url = `https://www.ebay.com/sch/i.html?_nkw=${encodedQuery}`;
    chrome.tabs.create({ url: url });
  });

  // Google Shopping
  document.getElementById('btn-google').addEventListener('click', () => {
    const url = `https://www.google.com/search?tbm=shop&q=${encodedQuery}`;
    chrome.tabs.create({ url: url });
  });
}
