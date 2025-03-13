// index.ts

import { lock, mytrips, register } from "../../utils/routing"

Component({
  data: {
    avatarURL: '',
    isPageShowing: false,
    setting: {
      skew: 0,
      rotate: 0,
      showLocation: true,
      showScale: true,
      subKey: '',
      layerStyle: 1,
      enableZoom: true,
      enableScroll: true,
      enableRotate: false,
      showCompass: false,
      enable3D: false,
      enableOverlooking: false,
      enableSatellite: false,
      enableTraffic: false,
    },
    location: {
      latitude: 23.099994,
      longitude: 113.324520,
    },
    scale: 19,
    markers: [
      {
        iconPath: "/resources/car.png",
        id: 0,
        latitude: 23.099994,
        longitude: 113.324520,
        width: 50,
        height: 50
      },
      {
        iconPath: "/resources/car.png",
        id: 1,
        latitude: 23.099994,
        longitude: 114.324520,
        width: 50,
        height: 50
      },
      {
        iconPath: "/resources/car.png",
        id: 2,
        latitude: 29.756825521115363,
        longitude: 121.87222114786053,
        width: 20,
        height: 20
      }
    ],
  },
  methods: {
    onMyLocationTap() {
      wx.getLocation({
        type: 'gcj02',
        success: res => {
          this.setData({
            location: {
              latitude: res.latitude,
              longitude: res.longitude
            }
          })
        },
        fail: () => {
          wx.showToast({
            icon: 'none',
            title: '请前往设置页授权',
          })
        }
      })
    },
    onScanTap() {
      const navigateToRegister = async () => {
        await this.selectComponent('#licModal').showModal()
        // TODO: get car id from result
        const carID = 'car123'
        const redirectURL = lock({
          car_id: carID,
        })
        wx.navigateTo({
          url: register({
            redirectURL,
          })
        })
      }
      wx.scanCode({
        success: console.error,
        fail: navigateToRegister
      })
    },
    onShow() {
      this.setData({
        isPageShowing: true,
      })
      const userInfo = getApp<IAppOption>().globalData.userInfo
      console.log(99999, userInfo)
      this.setData({
        avatarURL: userInfo?.avatarUrl
      })
    },
    onHide() {
      this.setData({
        isPageShowing: false,
      })
    },
    onMyTripsTap() {
      wx.navigateTo({
        url: mytrips(),
      })
    },
    moveCars() {
      const map = wx.createMapContext('map')
      const markerId = 0
      const moveCar = (markerId: number) => {
        const dest = this.data.markers.find(marker => marker.id === markerId)
        if (!dest) {
          return
        }
        dest.latitude += 0.1
        dest.longitude += 0.1
        map.translateMarker({
          destination: {
            latitude: dest.latitude,
            longitude: dest.longitude,
          },
          markerId,
          autoRotate: false,
          rotate: 0,
          duration: 5000,
          animationEnd: () => {
            if (this.data.isPageShowing) {
              moveCar(markerId)
            }
          }
        })
      }
      moveCar(markerId)
    },
  }
})
