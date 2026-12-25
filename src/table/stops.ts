/** the stops of the day, in scroll order */
export type StopId = 'home' | 'car' | 'frame' | 'tyre' | 'tank' | 'coins' | 'printer' | 'papers' | 'night'
export const ORDER: StopId[] = ['home', 'car', 'frame', 'tyre', 'tank', 'coins', 'printer', 'papers', 'night']

/** how far down the page each stop is, in screens; the long moves get more road */
export const SPOT = [0, 1.6, 2.9, 3.95, 4.95, 6.05, 7.25, 8.9, 10.5]
export const ROAD = SPOT[SPOT.length - 1] + 1
