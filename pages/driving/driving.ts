// pages/driving/driving.ts

import { rental } from "../../service/proto_gen/rental/rental_pb"
import { TripService } from "../../service/trip"
import { formatDuration, formatFee } from "../../utils/format"
import { DrivingOpts, mytrips } from "../../utils/routing"

const updateIntervalSec = 5

function durationStr(sec: number) {
  const dur = formatDuration(sec)
  return `${dur.hh}:${dur.mm}:${dur.ss}`
}

Component({
  data: {
    timer: undefined as number | undefined,
    tripID: '',
    location: {
      latitude: 32.92,
      longitude: 118.46,
    },
    scale: 14,
    elapsed: '00:00:00',
    fee: '0.00',
  },
  methods: {
    onLoad(opt: DrivingOpts) {
      console.log('current trip', opt.trip_id)
      this.setData({
        tripID: opt.trip_id,
      })
      this.setupLocationUpdator()
      this.setupTimer(opt.trip_id)
    },
    onUnload() {
      console.log('stopLocationUpdate')
      wx.stopLocationUpdate()
      if (this.data.timer) {
        clearInterval(this.data.timer)
      }
    },
    setupLocationUpdator() {
      wx.startLocationUpdate({
        fail: console.error,
      })
      wx.onLocationChange(loc => {
        this.setData({
          location: {
            latitude: loc.latitude,
            longitude: loc.longitude,
          }
        })
      })
    },
    async setupTimer(tripID: string) {
      const trip = await TripService.updateTripPos(tripID)
      if (trip.status !== rental.v1.TripStatus.IN_PROGRESS) {
        console.error('trip not in progress')
        return
      }
      let secSinceLastUpdate = 0
      let lastUpdateDurationSec = Number(trip.current!.timestampSec!) - Number(trip.start!.timestampSec!)
      this.setData({
        elapsed: durationStr(lastUpdateDurationSec),
        fee: formatFee(trip.current!.feeCent!)
      })
      this.data.timer = setInterval(() => {
        secSinceLastUpdate++
        if (secSinceLastUpdate % 5 === 0) {
          TripService.updateTripPos(tripID, {
            latitude: this.data.location.latitude,
            longitude: this.data.location.longitude,
          }).then(trip => {
            lastUpdateDurationSec = Number(trip.current!.timestampSec!) - Number(trip.start!.timestampSec!)
            secSinceLastUpdate = 0
            this.setData({
              fee: formatFee(trip.current!.feeCent!)
            })
          }).catch(console.error)
        }
         this.setData({
          elapsed: durationStr(lastUpdateDurationSec + secSinceLastUpdate),
        })
      }, 1000)
    },
    onEndTripTap() {
      TripService.finishTrip(this.data.tripID).then(() => {
        wx.redirectTo({
          url: mytrips(),
        }).catch(err => {
          console.error(err)
          wx.showToast({
            title: '结束行程失败',
            icon: 'none',
          })
        })
      })
    },
  }
})