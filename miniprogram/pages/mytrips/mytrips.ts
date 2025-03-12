// pages/mytrips/mytrips.ts

import { register } from "../../utils/routing"

interface Trip {
  id: string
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
      this.populateTrips()
      this.setData({
        avatarURL: getApp().globalData.userInfo.avatarUrl,
      })
    },
    onReady() {
      wx.createSelectorQuery().select('#heading')
        .boundingClientRect(rect => {
          const height = wx.getWindowInfo().windowHeight - rect.height

          this.setData({
            tripsHeight: height,
            navCount: Math.round(height / 50),
          })
        }).exec()
    },
    populateTrips() {
      const mainItems: MainItem[] = []
      const navItems: NavItem[] = []
      let navSel = ''
      let prevNav = ''
      for (let i = 0; i < 100; i++) {
        const mainId = 'main-' + i
        const navId = 'nav-' + i
        const tripId = (10001 + i).toString()
        if (!prevNav) {
          prevNav = navId
        }
        mainItems.push({
          id: mainId,
          navId: navId,
          navScrollId: prevNav,
          data: {
            id: tripId,
            start: '东方明珠',
            end: '迪士尼',
            distance: '27.0公里',
            duration: '0时44分',
            fee: '128.00元',
            status: '已完成',
          }
        })
        navItems.push({
          id: navId,
          mainId: mainId,
          label: tripId,
        })
        if (i === 0) {
          navSel = navId
        }
        prevNav = navId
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