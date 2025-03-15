// pages/lock/lock.ts

import { TripService } from "../../service/trip"
import { drving, LockOpts } from "../../utils/routing"

const shareLocationKey = 'share_location'

Component({
  data: {
    shareLocation: false,
    avatarURL: '',
  },
  methods: {
    onLoad(opt: LockOpts) {
      console.log('unlocking car', opt.car_id)
      this.setData({
        avatarURL: getApp().globalData.userInfo.avatarUrl,
        shareLocation: wx.getStorageSync(shareLocationKey) || false,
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
        success: loc => {
          console.log('starting a trip', {
            location: {
              latitude: loc.latitude,
              longitude: loc.longitude,
            },
            // TODO: 需双向绑定
            avatarURL: this.data.shareLocation ? this.data.avatarURL : '',
          })

          TripService.CreateTrip({
            start: 'abc',
          })
          return

          const tripID = 'trip456'

          wx.showLoading({
            title: '开锁中',
            mask: true,
          })
          setTimeout(() => {
            wx.redirectTo({
              url: drving({
                trip_id: tripID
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