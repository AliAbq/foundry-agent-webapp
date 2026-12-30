import { useState } from 'react';

export interface ReportMetric {
  label: string;
  value: string | number;
  unit?: string;
}

export interface ReportActivity {
  name: string;
  planned: number;
  actual: number;
}

export interface InteractiveReportData {
  title: string;
  division?: string;
  date?: string;
  source?: string;
  metrics?: ReportMetric[];
  activities?: ReportActivity[];
}

interface InteractiveReportProps {
  data: InteractiveReportData;
}

export function InteractiveReport({
  data,
}: InteractiveReportProps) {
  const [filter, setFilter] = useState<'all' | 'delayed'>('all');
  const [showPlanned, setShowPlanned] = useState(true);
  const [showActual, setShowActual] = useState(true);

  const activities = (data.activities ?? []).filter(
    (item) =>
      Number.isFinite(item.planned) &&
      Number.isFinite(item.actual) &&
      item.planned >= 0 &&
      item.planned <= 100 &&
      item.actual >= 0 &&
      item.actual <= 100
  );

  const filteredActivities = activities.filter(
    (item) =>
      filter === 'all' || item.actual < item.planned
  );

  const formatNumber = (value: number) =>
    value.toLocaleString('en-US', {
      maximumFractionDigits: 2,
    });

  const buttonStyle = (active: boolean) => ({
    padding: '8px 14px',
    border: '1px solid #98C13D',
    borderRadius: '8px',
    background: active ? '#526D20' : 'transparent',
    color: active ? '#FFFFFF' : 'inherit',
    cursor: 'pointer',
    fontSize: '13px',
  });

  return (
    <section
      dir="rtl"
      style={{
        width: '100%',
        boxSizing: 'border-box',
        border: '1px solid #98C13D',
        borderRadius: '16px',
        padding: '20px',
        margin: '16px 0',
        color: 'inherit',
        background: 'var(--colorNeutralBackground1)',
        fontFamily: 'Segoe UI, Arial, sans-serif',
      }}
    >
      <header
        style={{
          borderBottom: '3px solid #98C13D',
          paddingBottom: '14px',
          marginBottom: '20px',
        }}
      >
        <div
          style={{
            color: '#789D32',
            fontSize: '12px',
            fontWeight: 700,
            letterSpacing: '1px',
          }}
        >
          PDC-AI | PROJECT ANALYTICS
        </div>

        <h2 style={{ margin: '10px 0' }}>
          {data.title}
        </h2>

        {data.division && (
          <div>الدائرة: {data.division}</div>
        )}

        {data.date && (
          <div style={{ fontSize: '12px', opacity: 0.8 }}>
            تاريخ البيانات: {data.date}
          </div>
        )}
      </header>

      {!!data.metrics?.length && (
        <div
          style={{
            display: 'grid',
            gridTemplateColumns:
              'repeat(auto-fit, minmax(140px, 1fr))',
            gap: '12px',
            marginBottom: '24px',
          }}
        >
          {data.metrics.map((metric, index) => (
            <div
              key={index}
              style={{
                border: '1px solid #98C13D',
                borderRadius: '12px',
                padding: '16px',
                borderTop: '4px solid #98C13D',
              }}
            >
              <div
                style={{
                  fontSize: '13px',
                  marginBottom: '10px',
                }}
              >
                {metric.label}
              </div>

              <div
                style={{
                  fontSize: '24px',
                  fontWeight: 700,
                  overflowWrap: 'anywhere',
                }}
              >
                {typeof metric.value === 'number'
                  ? formatNumber(metric.value)
                  : metric.value}

                {metric.unit && (
                  <span
                    style={{
                      fontSize: '13px',
                      marginInlineStart: '5px',
                    }}
                  >
                    {metric.unit}
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {activities.length > 0 && (
        <>
          <h3>مقارنة الإنجاز المخطط والفعلي</h3>

          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              gap: '8px',
              marginBottom: '18px',
            }}
          >
            <button
              type="button"
              style={buttonStyle(filter === 'all')}
              aria-pressed={filter === 'all'}
              onClick={() => setFilter('all')}
            >
              جميع الأنشطة
            </button>

            <button
              type="button"
              style={buttonStyle(filter === 'delayed')}
              aria-pressed={filter === 'delayed'}
              onClick={() => setFilter('delayed')}
            >
              الأنشطة المتأخرة
            </button>

            <button
              type="button"
              style={buttonStyle(showPlanned)}
              aria-pressed={showPlanned}
              onClick={() => setShowPlanned(!showPlanned)}
            >
              المخطط
            </button>

            <button
              type="button"
              style={buttonStyle(showActual)}
              aria-pressed={showActual}
              onClick={() => setShowActual(!showActual)}
            >
              الفعلي
            </button>
          </div>

          <div
            style={{
              display: 'flex',
              gap: '20px',
              flexWrap: 'wrap',
              fontSize: '12px',
              marginBottom: '20px',
            }}
          >
            <span style={{ color: '#F7941D' }}>
              ● الإنجاز المخطط
            </span>

            <span style={{ color: '#789D32' }}>
              ● الإنجاز الفعلي
            </span>
          </div>

          {filteredActivities.map((item, index) => {
            const variance = item.actual - item.planned;

            return (
              <div
                key={index}
                style={{
                  marginBottom: '20px',
                  paddingBottom: '14px',
                  borderBottom:
                    '1px solid var(--colorNeutralStroke2)',
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    flexWrap: 'wrap',
                    gap: '8px',
                    marginBottom: '10px',
                    fontSize: '13px',
                    fontWeight: 600,
                  }}
                >
                  <span>{item.name}</span>

                  <span
                    style={{
                      color:
                        variance < 0
                          ? '#D13438'
                          : '#789D32',
                    }}
                  >
                    الانحراف: {variance > 0 ? '+' : ''}
                    {formatNumber(variance)} نقطة مئوية
                  </span>
                </div>

                {showPlanned && (
                  <div style={{ marginBottom: '8px' }}>
                    <div
                      style={{
                        fontSize: '12px',
                        marginBottom: '4px',
                      }}
                    >
                      المخطط: {formatNumber(item.planned)}%
                    </div>

                    <svg
                      width="100%"
                      height="16"
                      role="img"
                      aria-label={`المخطط ${item.planned}%`}
                    >
                      <rect
                        width="100%"
                        height="16"
                        rx="5"
                        fill="#77787B"
                        opacity="0.15"
                      />
                      <rect
                        width={`${item.planned}%`}
                        height="16"
                        rx="5"
                        fill="#F7941D"
                      >
                        <title>
                          {item.name}: {item.planned}%
                        </title>
                      </rect>
                    </svg>
                  </div>
                )}

                {showActual && (
                  <div>
                    <div
                      style={{
                        fontSize: '12px',
                        marginBottom: '4px',
                      }}
                    >
                      الفعلي: {formatNumber(item.actual)}%
                    </div>

                    <svg
                      width="100%"
                      height="16"
                      role="img"
                      aria-label={`الفعلي ${item.actual}%`}
                    >
                      <rect
                        width="100%"
                        height="16"
                        rx="5"
                        fill="#77787B"
                        opacity="0.15"
                      />
                      <rect
                        width={`${item.actual}%`}
                        height="16"
                        rx="5"
                        fill="#98C13D"
                      >
                        <title>
                          {item.name}: {item.actual}%
                        </title>
                      </rect>
                    </svg>
                  </div>
                )}
              </div>
            );
          })}

          {filteredActivities.length === 0 && (
            <p>لا توجد أنشطة مطابقة للتصفية الحالية.</p>
          )}
        </>
      )}

      {!activities.length && !data.metrics?.length && (
        <p>لا تتوفر بيانات رقمية صالحة للعرض.</p>
      )}

      {data.source && (
        <div
          style={{
            fontSize: '12px',
            opacity: 0.8,
            marginTop: '20px',
          }}
        >
          مصدر البيانات: {data.source}
        </div>
      )}

      <footer
        style={{
          textAlign: 'center',
          fontSize: '11px',
          marginTop: '20px',
          opacity: 0.7,
        }}
      >
        PDC-AI | Intelligent Project Management
      </footer>
    </section>
  );
}

export default InteractiveReport;
