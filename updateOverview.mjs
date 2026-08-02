import fs from 'fs';

const filePath = 'c:/Users/mummy/Downloads/WEB APP/Mufasa-lab/apps/mobile/components/dashboard/OverviewScreen.tsx';
let content = fs.readFileSync(filePath, 'utf8');

// 1. Add new state variables
content = content.replace(
  /const \[cancelledOrdersCount, setCancelledOrdersCount\] = useState\(0\);/,
  `const [cancelledOrdersCount, setCancelledOrdersCount] = useState(0);
  const [todayFollowupsCount, setTodayFollowupsCount] = useState(0);
  const [successRate, setSuccessRate] = useState(0);
  const [timeFilter, setTimeFilter] = useState<'TODAY' | 'WEEK' | 'MONTH' | 'ALL'>('ALL');`
);

content = content.replace(
  /const \[selectedCategory, setSelectedCategory\] = useState<'DELIVERED' \| 'PENDING' \| 'CANCELLED' \| null>\(null\);/,
  `const [selectedCategory, setSelectedCategory] = useState<'DELIVERED' | 'PENDING' | 'CANCELLED' | 'FOLLOWUPS' | null>(null);`
);

// 2. Add useEffect for computing metrics and replace logic in fetchMyStats
const computeMetricsCode = `
  useEffect(() => {
    computeMetrics();
  }, [allOrders, timeFilter]);

  const computeMetrics = () => {
    let revenue = 0;
    let delivered = 0;
    let pending = 0;
    let cancelled = 0;
    let followups = 0;
    let handled = 0;

    const now = new Date();
    
    (allOrders || []).forEach((o: any) => {
      const orderDate = new Date(o.created_at);
      
      // Filter by time
      if (timeFilter === 'TODAY') {
        if (orderDate.toDateString() !== now.toDateString()) return;
      } else if (timeFilter === 'WEEK') {
        const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
        if (orderDate < weekAgo) return;
      } else if (timeFilter === 'MONTH') {
        const monthAgo = new Date(now.getFullYear(), now.getMonth() - 1, now.getDate());
        if (orderDate < monthAgo) return;
      }

      handled += 1;
      const status = o.status;
      if (status === 'DELIVERED') {
        delivered += 1;
        revenue += (o.total_amount || 0);
      } else if (['NEW', 'SCHEDULED', 'CONFIRMED'].includes(status)) {
        pending += 1;
        if (status === 'SCHEDULED' && o.scheduled_date) {
           const schedDate = new Date(o.scheduled_date);
           if (schedDate.toDateString() === now.toDateString() || schedDate < now) {
             followups += 1;
           }
        }
      } else if (['CANCELLED', 'RETURNED'].includes(status)) {
        cancelled += 1;
      }
    });

    setTotalRevenue(revenue);
    setMyDeliveries(delivered);
    setPendingOrdersCount(pending);
    setCancelledOrdersCount(cancelled);
    setTodayFollowupsCount(followups);
    setSuccessRate(handled > 0 ? Math.round((delivered / handled) * 100) : 0);
    
    if (!callRep?.isSuperAdmin) {
      setMyEarnings(revenue * commissionRate);
    }
  };
`;

content = content.replace(
  /useEffect\(\(\) => \{\n    if \(callRep\?\.id\) \{\n      fetchMyStats\(\);\n    \}\n  \}, \[callRep\]\);/,
  `useEffect(() => {
    if (callRep?.id) {
      fetchMyStats();
    }
  }, [callRep]);\n${computeMetricsCode}`
);

// Remove calculation logic from fetchMyStats
content = content.replace(
  /      let revenue = 0;[\s\S]*?setMyEarnings\(revenue \* commissionRate\);\n      \}/,
  `// Metrics are now computed via useEffect`
);

// 3. Update getFilteredOrders
const getFilteredOrdersCode = `  const getFilteredOrders = () => {
    if (!selectedCategory) return [];
    const now = new Date();
    
    return allOrders.filter(o => {
      const orderDate = new Date(o.created_at);
      if (timeFilter === 'TODAY' && orderDate.toDateString() !== now.toDateString()) return false;
      if (timeFilter === 'WEEK') {
        const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
        if (orderDate < weekAgo) return false;
      }
      if (timeFilter === 'MONTH') {
        const monthAgo = new Date(now.getFullYear(), now.getMonth() - 1, now.getDate());
        if (orderDate < monthAgo) return false;
      }

      if (selectedCategory === 'DELIVERED') return o.status === 'DELIVERED';
      if (selectedCategory === 'PENDING') return ['NEW', 'SCHEDULED', 'CONFIRMED'].includes(o.status);
      if (selectedCategory === 'CANCELLED') return ['CANCELLED', 'RETURNED'].includes(o.status);
      if (selectedCategory === 'FOLLOWUPS') {
         if (o.status !== 'SCHEDULED' || !o.scheduled_date) return false;
         const schedDate = new Date(o.scheduled_date);
         return schedDate.toDateString() === now.toDateString() || schedDate < now;
      }
      return false;
    });
  };`;

content = content.replace(
  /  const getFilteredOrders = \(\) => \{[\s\S]*?  \};/,
  getFilteredOrdersCode
);

// 4. Modal Title update
content = content.replace(
  /    if \(selectedCategory === 'CANCELLED'\) title = 'Lost \/ Cancelled';/,
  `    if (selectedCategory === 'CANCELLED') title = 'Lost / Cancelled';
    if (selectedCategory === 'FOLLOWUPS') title = 'Today\\'s Follow-ups';`
);

// 5. UI Updates - Time Filter Bar
const timeFilterBar = `
          {/* Time Filter Bar */}
          <View style={{ flexDirection: 'row', justifyContent: 'center', marginBottom: 12, gap: 8 }}>
            {['TODAY', 'WEEK', 'MONTH', 'ALL'].map((f) => (
              <TouchableOpacity
                key={f}
                onPress={() => setTimeFilter(f as any)}
                style={{
                  paddingHorizontal: 12,
                  paddingVertical: 6,
                  borderRadius: 20,
                  backgroundColor: timeFilter === f ? theme.primary : 'rgba(255,255,255,0.05)',
                  borderWidth: 1,
                  borderColor: timeFilter === f ? theme.primary : theme.border
                }}
              >
                <Text style={{ fontSize: 11, color: timeFilter === f ? '#fff' : theme.textMuted, fontWeight: 'bold' }}>
                  {f === 'TODAY' ? 'Today' : f === 'WEEK' ? 'This Week' : f === 'MONTH' ? 'This Month' : 'All Time'}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
`;

content = content.replace(
  /            \{loading \? \(/g,
  timeFilterBar + '\n            {loading ? ('
);

// 6. UI Updates - Success Rate & Follow ups
content = content.replace(
  /<Text style=\{\[styles\.kpiVal, \{ color: '#ef4444' \}\]\}>\{cancelledOrdersCount\}<\/Text>\n                      <Text style=\{\[styles\.kpiLbl, \{ color: theme\.textMuted \}\]\}>Cancelled \/ Returned<\/Text>\n                    <\/View>\n                  <\/TouchableOpacity>\n                <\/View>/g,
  `<Text style={[styles.kpiVal, { color: '#ef4444' }]}>{cancelledOrdersCount}</Text>
                      <Text style={[styles.kpiLbl, { color: theme.textMuted }]}>Cancelled / Returned</Text>
                    </View>
                  </TouchableOpacity>
                </View>

                <View style={[styles.kpiGrid, { marginTop: 8 }]}>
                  <TouchableOpacity style={styles.kpiBoxWrapper} onPress={() => setSelectedCategory('FOLLOWUPS')}>
                    <View style={[styles.kpiBox, { backgroundColor: theme.innerBoxBg, borderColor: theme.innerBoxBorder, borderWidth: 1 }]}>
                      <Text style={[styles.kpiVal, { color: '#3b82f6' }]}>{todayFollowupsCount}</Text>
                      <Text style={[styles.kpiLbl, { color: theme.textMuted }]}>Today's Follow-ups</Text>
                    </View>
                  </TouchableOpacity>
                  <View style={styles.kpiBoxWrapper}>
                    <View style={[styles.kpiBox, { backgroundColor: theme.innerBoxBg, borderColor: theme.innerBoxBorder, borderWidth: 1 }]}>
                      <Text style={[styles.kpiVal, { color: '#10b981' }]}>{successRate}%</Text>
                      <Text style={[styles.kpiLbl, { color: theme.textMuted }]}>Success Rate</Text>
                    </View>
                  </View>
                </View>`
);

fs.writeFileSync(filePath, content);
console.log('Update script completed successfully!');
