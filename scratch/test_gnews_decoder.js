async function decodeGoogleNewsUrl(gnewsUrl) {
  try {
    const res = await fetch(gnewsUrl, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
      }
    });
    const html = await res.text();
    
    // Look for data-n-a-id, c-wiz, or [["Fbv4je"...]]
    // Google News page embeds: [1,null,null,null,null,null,null,null,null,null,null,null,null,null,["Fbv4je","[...]",null]
    // Or in data-p, data-c, or form
    const batchexecuteMatch = html.match(/\["Fbv4je","\[\\"([^\\]+)\\"/);
    console.log('Batch execute match:', batchexecuteMatch ? batchexecuteMatch[1] : 'none');

    // Also look for real publisher URLs in the html
    // For example, any link with rel="noopener noreferrer" or target="_blank"
    const aMatches = [...html.matchAll(/<a[^>]+href="(https?:\/\/[^">]+)"[^>]*>/g)];
    for (const m of aMatches) {
      if (!m[1].includes('google.com') && !m[1].includes('gstatic.com') && !m[1].includes('youtube.com')) {
        console.log('Found non-google <a> link:', m[1]);
      }
    }

    // Also check jsname="tPaQTa" or class="WwrzSb"
    const jsnameMatch = html.match(/jsname="[^"]+"[^>]*href="([^"]+)"/g);
    console.log('jsname matches:', jsnameMatch);

    // Check for sn-va or data-url in HTML
    const dataUrlMatch = html.match(/data-url="([^"]+)"/g);
    console.log('data-url matches:', dataUrlMatch);

    // Check for window.location or navigate
    const navMatch = html.match(/window\.location\.replace\(["']([^"']+)["']\)/);
    console.log('nav match:', navMatch);

  } catch (err) {
    console.error('Error:', err.message);
  }
}

decodeGoogleNewsUrl('https://news.google.com/rss/articles/CBMiiwFBVV95cUxQbS0yMGNDMjk3NmROMERXa2Y0aW40WUtoTXRjM0ZKbEZtZzBISzBxYmdheDFNV0doZ0c2bkNJYjZKUmRrYVpva25ZZ1NFOFZCWVVJV1NGYmotNWpFcUZtZnEtS29QZUpQdGNrYW1iX1JET19pUF9ScjZuR2JIck5JM2o0YjBiNmphVk40?oc=5');

