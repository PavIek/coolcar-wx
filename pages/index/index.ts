// index.ts

import { CarService } from "../../service/car"
import { ProfileService } from "../../service/profile"
import { rental } from "../../service/proto_gen/rental/rental_pb"
import { TripService } from "../../service/trip"
import { drving, lock, mytrips, register } from "../../utils/routing"

interface Marker {
  iconPath: string
  id: number
  latitude: number
  longitude: number
  width: number
  height: number
}

const defaultAvatar = '/resources/car.png'
const initialLat = 29.755668615201788
const initialLng = 121.86790315980448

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
      latitude: initialLat,
      longitude: initialLng,
    },
    scale: 15,
    markers: [] as Marker[],
    socket: undefined as WechatMiniprogram.SocketTask|undefined,
  },
  methods: {
    async onLoad() {
      const userInfo = await getApp<IAppOption>().globalData.userInfo
      if (userInfo) {
        this.setData({
          avatarURL: userInfo.avatarUrl,
        })
      }
    },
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
    async onScanTap() {
      const trips = await TripService.getTrips(rental.v1.TripStatus.IN_PROGRESS)
      if ((trips.trips?.length || 0) > 0) {
        await this.selectComponent('#tripModal').showModal()
        wx.navigateTo({
          url: drving({
            trip_id: trips.trips![0].id!,
          })
        })
        return
      }
      const navigateToRegister = async () => {
        // TODO: get car id from result
        const carID = '60af01e5a21ead3dccbcd1d9'
        const lockURL = lock({
          car_id: carID,
        })
        const prof = await ProfileService.getProfile()
        if (prof.identityStatus === rental.v1.IdentityStatus.VERIFIED) {
          wx.navigateTo({
            url: lockURL,
          })
        } else {
          await this.selectComponent('#licModal').showModal()
          wx.navigateTo({
            url: register({
              redirectURL: lockURL,
            })
          })
        }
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
      if (!this.data.socket) {
        this.setData({
          markers: [],
        }, () => {
          this.setupCarPosUpdater()
        })
      }
    },
    onHide() {
      this.setData({
        isPageShowing: false,
      })
      if (this.data.socket) {
        this.data.socket.close({
          success: () => {
            this.setData({
              socket: undefined,
            })
          }
        })
      }
    },
    onMyTripsTap() {
      wx.navigateTo({
        url: mytrips(),
      })
    },
    setupCarPosUpdater() {
      const map = wx.createMapContext('map')
      const markersByCarID = new Map<string, Marker>()
      let translationInProgress = false
      const endTranslation = () => {
        translationInProgress = false
      }
      const socket = CarService.subscribe(car => {
        if (!car.id || translationInProgress || !this.data.isPageShowing) {
          console.log('dropped')
          return
        }
        const marker = markersByCarID.get(car.id)
        if (!marker) {
          const newMarker: Marker = {
            id: this.data.markers.length,
            iconPath: car.car?.driver?.avatarUrl || defaultAvatar,
            latitude: car.car?.position?.latitude || initialLat,
            longitude: car.car?.position?.longitude || initialLng,
            height: 20,
            width: 20,
          }
          markersByCarID.set(car.id, newMarker)
          this.data.markers.push(newMarker)
          translationInProgress = true
          this.setData({
            markers: this.data.markers,
          }, endTranslation)
          return
        }

        const newAvatar = car.car?.driver?.avatarUrl || defaultAvatar
        const newLat = car.car?.position?.latitude || initialLat
        const newLng = car.car?.position?.longitude || initialLng
        if (marker.iconPath !== newAvatar) {
          marker.iconPath = newAvatar
          marker.latitude = newLat
          marker.longitude = newLng
          translationInProgress = true
          this.setData({
            markers: this.data.markers,
          }, endTranslation)
          return
        }

        if (marker.latitude !== newLat || marker.longitude !== newLng) {
          translationInProgress = true
          map.translateMarker({
            markerId: marker.id,
            destination: {
              latitude: newLat,
              longitude: newLng,
            },
            autoRotate: false,
            rotate: 0,
            duration: 60,
            animationEnd: endTranslation
          })
        }


      })
      this.setData({
        socket,
      })
    },
  }
})
