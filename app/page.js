'use client';

import { useMemo, useState } from 'react';

const initialTrucks = [
  {
    id: 'TR-204',
    driver: 'Avery Miles',
    currentLocation: 'Amarillo, TX',
    eta: '16:20',
    status: 'En Route',
    notes: 'Overnight stop planned in Wichita Falls',
    payloads: [
      {
        id: 'PL-810',
        description: 'HVAC Units',
        destination: 'Denver, CO',
        weight: '18,400 lb',
        status: 'In Transit',
        lastUpdated: '07:45'
      }
    ]
  },
  {
    id: 'TR-311',
    driver: 'Kai Flores',
    currentLocation: 'Flagstaff, AZ',
    eta: '22:10',
    status: 'En Route',
    notes: 'Running ahead of schedule by 35 minutes',
    payloads: [
      {
        id: 'PL-933',
        description: 'Medical Refrigeration',
        destination: 'Las Vegas, NV',
        weight: '9,200 lb',
        status: 'In Transit',
        lastUpdated: '08:15'
      },
      {
        id: 'PL-947',
        description: 'Sterile Packaging',
        destination: 'Las Vegas, NV',
        weight: '4,500 lb',
        status: 'Picked Up',
        lastUpdated: '09:05'
      }
    ]
  },
  {
    id: 'TR-118',
    driver: 'Morgan Tate',
    currentLocation: 'Depot: Tulsa, OK',
    eta: '--',
    status: 'Idle',
    notes: 'On standby for high-priority payloads',
    payloads: []
  }
];

const initialPendingPayloads = [
  {
    id: 'PL-915',
    description: 'Industrial Refrigerators',
    destination: 'Salt Lake City, UT',
    weight: '22,000 lb',
    readyBy: '10:30'
  },
  {
    id: 'PL-918',
    description: 'Pharmaceutical Supplies',
    destination: 'Wichita, KS',
    weight: '11,400 lb',
    readyBy: '12:00'
  },
  {
    id: 'PL-924',
    description: 'Composite Materials',
    destination: 'San Antonio, TX',
    weight: '17,800 lb',
    readyBy: '11:15'
  }
];

export default function Home() {
  const [trucks, setTrucks] = useState(initialTrucks);
  const [pendingPayloads, setPendingPayloads] = useState(initialPendingPayloads);
  const [payloadForm, setPayloadForm] = useState({
    description: '',
    destination: '',
    weight: '',
    readyBy: ''
  });

  const metrics = useMemo(() => {
    const payloadsInTransit = trucks.reduce(
      (count, truck) =>
        count +
        truck.payloads.filter((payload) => payload.status !== 'Delivered').length,
      0
    );
    const deliveredToday = trucks.reduce(
      (count, truck) =>
        count + truck.payloads.filter((payload) => payload.status === 'Delivered').length,
      0
    );
    const idleUnits = trucks.filter((truck) => truck.status === 'Idle').length;

    return {
      trucks: trucks.length,
      payloadsInTransit,
      awaitingPickup: pendingPayloads.length,
      deliveredToday,
      idleUnits
    };
  }, [trucks, pendingPayloads.length]);

  const availableTrucks = useMemo(
    () =>
      trucks.map((truck) => ({
        id: truck.id,
        label: `${truck.id} — ${truck.driver}`
      })),
    [trucks]
  );

  const handleAssignPayload = (payloadId, truckId) => {
    const payload = pendingPayloads.find((candidate) => candidate.id === payloadId);
    if (!payload) return;

    setPendingPayloads((prev) => prev.filter((candidate) => candidate.id !== payloadId));
    setTrucks((prev) =>
      prev.map((truck) => {
        if (truck.id !== truckId) {
          return truck;
        }

        const nextPayloads = [
          ...truck.payloads,
          {
            ...payload,
            status: 'Dispatched',
            lastUpdated: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
          }
        ];

        return {
          ...truck,
          status: truck.status === 'Idle' ? 'Dispatched' : truck.status,
          payloads: nextPayloads
        };
      })
    );
  };

  const handleMarkDelivered = (truckId, payloadId) => {
    setTrucks((prev) =>
      prev.map((truck) => {
        if (truck.id !== truckId) {
          return truck;
        }

        const nextPayloads = truck.payloads.map((payload) =>
          payload.id === payloadId
            ? {
                ...payload,
                status: 'Delivered',
                lastUpdated: new Date().toLocaleTimeString([], {
                  hour: '2-digit',
                  minute: '2-digit'
                })
              }
            : payload
        );

        const remainingActive = nextPayloads.some(
          (payload) => payload.status !== 'Delivered'
        );

        return {
          ...truck,
          status: remainingActive ? truck.status : 'Idle',
          payloads: nextPayloads
        };
      })
    );
  };

  const handleMarkPickedUp = (truckId, payloadId) => {
    setTrucks((prev) =>
      prev.map((truck) => {
        if (truck.id !== truckId) {
          return truck;
        }

        const nextPayloads = truck.payloads.map((payload) =>
          payload.id === payloadId
            ? {
                ...payload,
                status: 'In Transit',
                lastUpdated: new Date().toLocaleTimeString([], {
                  hour: '2-digit',
                  minute: '2-digit'
                })
              }
            : payload
        );

        return {
          ...truck,
          status: 'En Route',
          payloads: nextPayloads
        };
      })
    );
  };

  const handleReturnToPool = (truckId, payloadId) => {
    let payloadToReturn;

    setTrucks((prev) =>
      prev.map((truck) => {
        if (truck.id !== truckId) {
          return truck;
        }

        const nextPayloads = truck.payloads.filter((payload) => {
          if (payload.id === payloadId) {
            payloadToReturn = {
              id: payload.id,
              description: payload.description,
              destination: payload.destination,
              weight: payload.weight,
              readyBy: new Date().toLocaleTimeString([], {
                hour: '2-digit',
                minute: '2-digit'
              })
            };
            return false;
          }
          return true;
        });

        return {
          ...truck,
          status: nextPayloads.length === 0 ? 'Idle' : truck.status,
          payloads: nextPayloads
        };
      })
    );

    if (payloadToReturn) {
      setPendingPayloads((prev) => [payloadToReturn, ...prev]);
    }
  };

  const handlePayloadFormChange = (field, value) => {
    setPayloadForm((prev) => ({
      ...prev,
      [field]: value
    }));
  };

  const handleCreatePayload = (event) => {
    event.preventDefault();

    if (!payloadForm.description.trim() || !payloadForm.destination.trim()) {
      return;
    }

    const newPayload = {
      id: `PL-${Math.floor(900 + Math.random() * 100)}`,
      description: payloadForm.description.trim(),
      destination: payloadForm.destination.trim(),
      weight: payloadForm.weight ? payloadForm.weight.trim() : 'Unspecified',
      readyBy: payloadForm.readyBy ? payloadForm.readyBy.trim() : 'ASAP'
    };

    setPendingPayloads((prev) => [newPayload, ...prev]);
    setPayloadForm({
      description: '',
      destination: '',
      weight: '',
      readyBy: ''
    });
  };

  return (
    <main className="dashboard">
      <header className="top-bar">
        <div>
          <h1>Atlas Freight Control</h1>
          <p>Live dispatch view · Updated {new Date().toLocaleTimeString()}</p>
        </div>
        <div className="top-bar__meta">
          <span>{metrics.trucks} trucks</span>
          <span>{metrics.payloadsInTransit} payloads in transit</span>
        </div>
      </header>

      <section className="stats">
        <article>
          <h2>Pending Pickup</h2>
          <strong>{metrics.awaitingPickup}</strong>
          <p>Loads staged at depots</p>
        </article>
        <article>
          <h2>In Transit</h2>
          <strong>{metrics.payloadsInTransit}</strong>
          <p>Loads currently on the road</p>
        </article>
        <article>
          <h2>Delivered Today</h2>
          <strong>{metrics.deliveredToday}</strong>
          <p>Confirmed drop-offs</p>
        </article>
        <article>
          <h2>Idle Units</h2>
          <strong>{metrics.idleUnits}</strong>
          <p>Trucks ready to dispatch</p>
        </article>
      </section>

      <section className="panel">
        <div className="panel__header">
          <h2>Fleet Status</h2>
          <span>Monitor active routes and last updates.</span>
        </div>
        <div className="grid">
          {trucks.map((truck) => (
            <article key={truck.id} className="truck-card">
              <header>
                <div>
                  <h3>{truck.id}</h3>
                  <p>{truck.driver}</p>
                </div>
                <span className={`badge badge--${truck.status.replace(/\s/g, '').toLowerCase()}`}>
                  {truck.status}
                </span>
              </header>
              <dl className="truck-meta">
                <div>
                  <dt>Location</dt>
                  <dd>{truck.currentLocation}</dd>
                </div>
                <div>
                  <dt>ETA</dt>
                  <dd>{truck.eta}</dd>
                </div>
              </dl>
              <p className="truck-notes">{truck.notes}</p>
              <div className="payload-list">
                {truck.payloads.length === 0 ? (
                  <p className="empty">No payloads assigned.</p>
                ) : (
                  truck.payloads.map((payload) => (
                    <section key={payload.id} className="payload-item">
                      <header>
                        <h4>{payload.description}</h4>
                        <span className={`chip chip--${payload.status.replace(/\s/g, '').toLowerCase()}`}>
                          {payload.status}
                        </span>
                      </header>
                      <dl>
                        <div>
                          <dt>Payload</dt>
                          <dd>{payload.id}</dd>
                        </div>
                        <div>
                          <dt>Destination</dt>
                          <dd>{payload.destination}</dd>
                        </div>
                        <div>
                          <dt>Weight</dt>
                          <dd>{payload.weight}</dd>
                        </div>
                        <div>
                          <dt>Updated</dt>
                          <dd>{payload.lastUpdated}</dd>
                        </div>
                      </dl>
                      <footer className="payload-actions">
                        {payload.status !== 'Delivered' && (
                          <button
                            type="button"
                            onClick={() => handleMarkDelivered(truck.id, payload.id)}
                          >
                            Mark delivered
                          </button>
                        )}
                        {payload.status === 'Dispatched' && (
                          <button
                            type="button"
                            onClick={() => handleMarkPickedUp(truck.id, payload.id)}
                          >
                            Picked up
                          </button>
                        )}
                        {payload.status !== 'Delivered' && (
                          <button
                            type="button"
                            onClick={() => handleReturnToPool(truck.id, payload.id)}
                          >
                            Return to pool
                          </button>
                        )}
                      </footer>
                    </section>
                  ))
                )}
              </div>
              {pendingPayloads.length > 0 && (
                <div className="assign-block">
                  <label htmlFor={`assign-${truck.id}`}>Assign payload</label>
                  <select
                    id={`assign-${truck.id}`}
                    defaultValue=""
                    onChange={(event) => {
                      const value = event.target.value;
                      if (!value) return;
                      handleAssignPayload(value, truck.id);
                      event.target.value = '';
                    }}
                  >
                    <option value="" disabled>
                      Select payload
                    </option>
                    {pendingPayloads.map((payload) => (
                      <option value={payload.id} key={payload.id}>
                        {payload.id} · {payload.destination}
                      </option>
                    ))}
                  </select>
                </div>
              )}
            </article>
          ))}
        </div>
      </section>

      <section className="panel">
        <div className="panel__header">
          <h2>Awaiting Pickup</h2>
          <span>Stage loads ready for dispatch.</span>
        </div>

        <form className="payload-form" onSubmit={handleCreatePayload}>
          <div>
            <label htmlFor="description">Description</label>
            <input
              id="description"
              placeholder="e.g. Copper Piping"
              value={payloadForm.description}
              onChange={(event) => handlePayloadFormChange('description', event.target.value)}
              required
            />
          </div>
          <div>
            <label htmlFor="destination">Destination</label>
            <input
              id="destination"
              placeholder="e.g. Omaha, NE"
              value={payloadForm.destination}
              onChange={(event) => handlePayloadFormChange('destination', event.target.value)}
              required
            />
          </div>
          <div>
            <label htmlFor="weight">Weight</label>
            <input
              id="weight"
              placeholder="e.g. 12,000 lb"
              value={payloadForm.weight}
              onChange={(event) => handlePayloadFormChange('weight', event.target.value)}
            />
          </div>
          <div>
            <label htmlFor="readyBy">Ready by</label>
            <input
              id="readyBy"
              placeholder="e.g. 13:45"
              value={payloadForm.readyBy}
              onChange={(event) => handlePayloadFormChange('readyBy', event.target.value)}
            />
          </div>
          <button type="submit">Add payload</button>
        </form>

        <div className="pending-grid">
          {pendingPayloads.length === 0 ? (
            <p className="empty">All payloads are assigned.</p>
          ) : (
            pendingPayloads.map((payload) => (
              <article key={payload.id}>
                <header>
                  <h3>{payload.description}</h3>
                  <span>{payload.id}</span>
                </header>
                <dl>
                  <div>
                    <dt>Destination</dt>
                    <dd>{payload.destination}</dd>
                  </div>
                  <div>
                    <dt>Weight</dt>
                    <dd>{payload.weight}</dd>
                  </div>
                  <div>
                    <dt>Ready by</dt>
                    <dd>{payload.readyBy}</dd>
                  </div>
                </dl>
                <footer>
                  <label htmlFor={`assign-pool-${payload.id}`}>Assign to truck</label>
                  <select
                    id={`assign-pool-${payload.id}`}
                    defaultValue=""
                    onChange={(event) => {
                      const truckId = event.target.value;
                      if (!truckId) return;
                      handleAssignPayload(payload.id, truckId);
                      event.target.value = '';
                    }}
                  >
                    <option value="" disabled>
                      Select truck
                    </option>
                    {availableTrucks.map((truck) => (
                      <option key={truck.id} value={truck.id}>
                        {truck.label}
                      </option>
                    ))}
                  </select>
                </footer>
              </article>
            ))
          )}
        </div>
      </section>
    </main>
  );
}
