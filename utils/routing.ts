export interface DrivingOpts {
    trip_id: string
}

export interface LockOpts {
    car_id: string
}

export interface RegisterOpts {
    redirect?: string
}

export interface RegisterParams {
    redirectURL: string
}

export const drving = (o: DrivingOpts) => {
    return `/pages/driving/driving?trip_id=${o.trip_id}`
}

export const lock = (o: LockOpts) => {
    return `/pages/lock/lock?car_id=${o.car_id}`
}

export const register = (p?: RegisterParams) => {
    const page = `/pages/register/register`
    if (!p) {
        return page
    }
    return `${page}?redirect=${encodeURIComponent(p.redirectURL)}`
}

export const mytrips = () => {
    return `/pages/mytrips/mytrips`
}