// pages/lock/lock.ts

import { rental } from "../../service/proto_gen/rental/rental_pb"
import { TripService } from "../../service/trip"
import { drving, LockOpts } from "../../utils/routing"

const shareLocationKey = 'share_location'

Component({
  data: {
    shareLocation: false,
    avatarURL: '',
    carID: '',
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
      const shareLocation: boolean = e.detail.value
      wx.setStorageSync(shareLocationKey, shareLocation)
    },
    onUnlockTap() {
      wx.getLocation({
        type: 'gcj02',
        success: async loc => {
          console.log('starting a trip', {
            location: {
              latitude: loc.latitude,
              longitude: loc.longitude,
            },
            // TODO: 需双向绑定
            avatarURL: this.data.shareLocation ? this.data.avatarURL : '',
          })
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
          setTimeout(() => {
            wx.redirectTo({
              url: drving({
                trip_id: trip.id!,
              }),
              complete: () => {
                wx.hideLoading()
              }
            })
          }, 2000)
        },
        fail: () => {
          wx.showToast({
            icon: 'none',
            title: '请前往设置页面授权位置信息',
          })
        }
      })
    },
  }
})