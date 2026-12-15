A customer buys Rs 760 worth of rice, pays Rs 260, and promises to bring the other Rs 500 tomorrow.

How do you record that in a few taps without counting tomorrow’s payment as another sale?

That’s the problem I picked for project 1 of my “12 Projects, $0 Infrastructure” series.

I built ShopBook, an offline Android prototype for Pakistani shopkeepers. It tracks stock, cash sales, udhaar and repayments in English and Urdu.

One small engineering decision made a big difference. Each sale keeps its original cost. If the wholesale price changes next week, last week’s gross profit stays the same.

The Android build uses Java, WebView and SQLite. It needs no server or paid API. The video shows the browser demo running the same ledger logic with sample data.

My next steps are testing on a physical phone and adding a backup and restore flow.

If you run a shop, what’s the hardest part of closing your khata at the end of the day?

#AndroidDevelopment #BuildInPublic #SQLite #Pakistan
