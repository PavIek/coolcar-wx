// pages/mytrips/mytrips.ts

import { ProfileService } from "../../service/profile"
import { rental } from "../../service/proto_gen/rental/rental_pb"
import { TripService } from "../../service/trip"
import { formatDuration, formatFee } from "../../utils/format"
import { register } from "../../utils/routing"

interface Trip {
  id: string
  shortId: string
  start: string
  end: string
  duration: string
  fee: string
  distance: string
  status: string
}

interface MainItem {
  id: string
  navId: string
  navScrollId: string
  data: Trip
}

interface NavItem {
  id: string
  mainId: string
  label: string
}

interface MainItemQueryResult {
  id: string
  top: number
  dataset: {
    navId: string
    navScrollId: string
  }
}

const tripStatusMap = new Map([
  [rental.v1.TripStatus.IN_PROGRESS, '进行中'],
  [rental.v1.TripStatus.FINSHED, '已完成'],
])

const licStatusMap = new Map([
  [rental.v1.IdentityStatus.UNSUBMITTED, '未认证'],
  [rental.v1.IdentityStatus.PENDING, '未认证'],
  [rental.v1.IdentityStatus.VERIFIED, '已认证'],
])


let layoutResolver = undefined as ((value?: unknown)=>void)|undefined

Component({
  data: {
    scrollStates: {
      mainItems: [] as MainItemQueryResult[],
    },
    indicatorDots: true,
    autoPlay: true,
    interval: 3000,
    duration: 500,
    circular: true,
    multiItemCount: 1,
    prevMargin: '',
    nextMargin: '',
    vertical: false,
    current: 0,
    promotionItems: [
      {
        img: 'https://img1.sycdn.imooc.com/1534bd6709be750417920764.jpg',
        promotionID: 1,
      },
      {
        img: 'https://img1.sycdn.imooc.com/67b2ab30080f22b416000682.jpg',
        promotionID: 2,
      },
      {
        img: 'https://img1.sycdn.imooc.com/4b242a6708bbf33516000682.jpg',
        promotionID: 3,
      },
    ],
    licStatus: licStatusMap.get(rental.v1.IdentityStatus.UNSUBMITTED),
    avatarURL: '',
    tripsHeight: 0,
    navCount: 0,
    mainItems: [] as MainItem[],
    navItems: [] as NavItem[],
    mainScroll: '',
    navSel: '',
    navScroll: '',
  },
  methods: {
    onLoad() {
      const layoutReady = new Promise((resolve) => {
        layoutResolver = resolve
      })
      Promise.all([TripService.getTrips(), layoutReady]).then(([trips]) => {
        this.populateTrips(trips.trips!)
      })
      this.setData({
        avatarURL: getApp().globalData.userInfo.avatarUrl,
      })
    },
    onShow() {
      ProfileService.getProfile().then(p => {
        this.setData({
          licStatus: licStatusMap.get(p.identityStatus||0),
        })
      })
    },
    onReady() {
      wx.createSelectorQuery().select('#heading')
        .boundingClientRect(rect => {
          const height = wx.getWindowInfo().windowHeight - rect.height
          this.setData({
            tripsHeight: height,
            navCount: Math.round(height / 50),
          }, () => {
            if (layoutResolver) {
              layoutResolver()
            }
          })
        }).exec()
    },
    populateTrips(trips: rental.v1.ITripEntity[]) {
      const mainItems: MainItem[] = []
      const navItems: NavItem[] = []
      let navSel = ''
      let prevNav = ''
      for (let i = 0; i < trips.length; i++) {
        const trip = trips[i]
        const mainId = 'main-' + i
        const navId = 'nav-' + i
        const shortId = trip.id?.substring(trip.id.length-6)
        if (!prevNav) {
          prevNav = navId
        }
        // distance: '27.0公里',
        // duration: '0时44分',
        // fee: '128.00元',
        // status: '已完成',
        const tripData: Trip = {
          id: trip.id||'',
          shortId: '****'+shortId,
          start: trip.trip?.start?.poiName||'未知',
          end: '',
          distance: '',
          duration: '',
          fee: '',
          status: tripStatusMap.get(trip.trip?.status!)||'未知',
        }
        const end = trip.trip?.end
        if (end) {
          tripData.end = end.poiName||'未知'
          tripData.distance = end.kmDriven?.toFixed(1)+'公里'
          tripData.fee = formatFee(end.feeCent||0)
          const dur = formatDuration(Number(end.timestampSec||0) - Number(trip.trip?.start?.timestampSec||0))
          tripData.duration = `${dur.hh}时${dur.mm}分`
        }
        mainItems.push({
          id: mainId,
          navId: navId,
          navScrollId: prevNav,
          data: tripData,
        })
        navItems.push({
          id: navId,
          mainId: mainId,
          label: shortId||'',
        })
        if (i === 0) {
          navSel = navId
        }
        prevNav = navId
      }
      console.log('nav count:', this.data.navCount)
      for (let i = 0; i < this.data.navCount-1; i++) {
        navItems.push({
          id: '',
          mainId: '',
          label: '',
        })
      }
      this.setData({
        mainItems,
        navItems,
        navSel,
      }, () => {
        this.prepareScrollStates()
      })
    },
    prepareScrollStates() {
      wx.createSelectorQuery().selectAll('.main-item')
        .fields({
          id: true,
          dataset: true,
          rect: true,
        }).exec(res => {
          this.setData({
            scrollStates: {
              mainItems: res[0]
            }
          })
        })
    },
    onSwiperChange(e: any) {
      console.log(e)
      if (!e.detail.source) {
        // caused by our program
        return
      }
      // process
    },
    onPromotionItemTap(e: any) {
      console.log('onPromotionItemTap', e)
      const promotionID = e.currentTarget.promotionId
      if (promotionID) {
        // claim this promotion
      }
    },
    onRegisterTap() {
      wx.navigateTo({
        url: register()
      })
    },
    onChooseAvatar(e: any) {
      this.setData({
        avatarURL: e.detail.avatarUrl,
      })
      const app = getApp()
      app.globalData.userInfo.avatarUrl = e.detail.avatarUrl
    },
    onNavItemTap(e: any) {
      const mainId: string = e.currentTarget?.dataset.mainId
      const navId: string = e.currentTarget?.id
      if (mainId && navId) {
        this.setData({
          mainScroll: mainId,
          navSel: navId,
        })
      }
    },
    onMainScroll(e: any) {
      const top: number = e.currentTarget?.offsetTop + e.detail.scrollTop
      if (top === undefined) {
        return
      }
      const selfItem = this.data.scrollStates.mainItems.find(v => v.top >= top)
      if (!selfItem) {
        return
      }
      this.setData({
        navSel: selfItem.dataset.navId,
        navScroll: selfItem.dataset.navScrollId,
      })
    },
  }
})