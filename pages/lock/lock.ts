// pages/lock/lock.ts

import { CarService } from "../../service/car"
import { car } from "../../service/proto_gen/car/car_pb"
import { rental } from "../../service/proto_gen/rental/rental_pb"
import { TripService } from "../../service/trip"
import { drving, LockOpts } from "../../utils/routing"

const shareLocationKey = 'share_location'

Component({
  data: {
    shareLocation: false,
    avatarURL: '',
    carID: '',
    carRefresher: 0,
  },
  methods: {
    onLoad(opt: LockOpts) {
      this.setData({
        avatarURL: getApp().globalData.userInfo.avatarUrl,
        shareLocation: wx.getStorageSync(shareLocationKey) || false,
        carID: opt.car_id,
      })
    },
    onChooseAvatar(e: any) {
      this.setData({
        avatarURL: e.detail.avatarUrl,
      })
      const app = getApp()
      app.globalData.userInfo.avatarUrl = e.detail.avatarUrl
    },
    onShareLocation(e: any) {
      this.setData({
        shareLocation: e.detail.value,
      })
      wx.setStorageSync(shareLocationKey, this.data.shareLocation)
    },
    onUnlockTap() {
      wx.getLocation({
        type: 'gcj02',
        success: async loc => {
          if (!this.data.carID) {
            console.error('no carID specified')
            return
          }
          let trip: rental.v1.ITripEntity
          try {
            trip = await TripService.createTrip({
              start: {
                latitude: loc.latitude,
                longitude: loc.longitude,
              },
              carId: this.data.carID,
              avatarUrl: this.data.shareLocation ? this.data.avatarURL : '',
            })
            if (!trip.id) {
              console.error('no tripID in response', trip)
              return
            }
          } catch(err) {
            wx.showToast({
              title: '创建行程失败',
              icon: 'none',
            })
            return
          }
          wx.showLoading({
            title: '开锁中',
            mask: true,
          })
          const carRefresher = setInterval(async () => {
            const c = await CarService.getCar(this.data.carID)
            if (c.status === car.v1.CarStatus.UNLOCKED) {
              this.clearCarRefresher()
              wx.redirectTo({
                url: drving({
                  trip_id: trip.id!,
                }),
                complete: () => {
                  wx.hideLoading()
                }
              })
            }
          }, 2000)
          this.setData({
            carRefresher,
          })
        },
        fail: () => {
          wx.showToast({
            icon: 'none',
            title: '请前往设置页面授权位置信息',
          })
        }
      })
    },
    onUnload() {
      this.clearCarRefresher()
      wx.hideLoading()
    },
    clearCarRefresher() {
      if (this.data.carRefresher) {
        clearInterval(this.data.carRefresher)
        this.setData({
          carRefresher: 0,
        })
      }
    },
  }
})