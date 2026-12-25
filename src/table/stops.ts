/** the stops of the day, in scroll order */
export type StopId = 'home' | 'phone' | 'coins' | 'tyre' | 'tank' | 'frame' | 'car' | 'printer' | 'night'
export const ORDER: StopId[] = ['home', 'phone', 'coins', 'tyre', 'tank', 'frame', 'car', 'printer', 'night']

/** how far down the page each stop is, in screens; the long moves get more road */
export const SPOT = [0, 1.5, 2.6, 3.6, 4.5, 5.5, 6.7, 7.8, 8.8]
export const ROAD = SPOT[SPOT.length - 1] + 1
