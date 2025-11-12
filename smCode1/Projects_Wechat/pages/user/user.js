// pages/user/user.js
// 用户页面 - 显示用户信息和功能菜单

// 引入浏览历史管理工具类，用于获取浏览历史数量
const { BrowseHistoryManager } = require('../../utils/storage.js')

Page({
  /**
   * 页面的初始数据
   * 这些数据会绑定到页面的WXML中，当数据变化时页面会自动更新
   */
  data: {
    browseHistory: []  // 浏览历史数组，用于显示历史记录数量
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
    this.loadStorageData()
  },

  /**
   * 生命周期函数--监听页面显示
   */
  onShow() {
    // 每次显示页面时刷新数据
    this.loadStorageData()
  },

  /**
   * 生命周期函数--监听页面初次渲染完成
   */
  onReady() {

  },

  /**
   * 生命周期函数--监听页面显示
   */
  onShow() {

  },

  /**
   * 生命周期函数--监听页面隐藏
   */
  onHide() {

  },

  /**
   * 生命周期函数--监听页面卸载
   */
  onUnload() {

  },

  /**
   * 页面相关事件处理函数--监听用户下拉动作
   */
  onPullDownRefresh() {

  },

  /**
   * 页面上拉触底事件的处理函数
   */
  onReachBottom() {

  },

  /**
   * 用户点击右上角分享
   */
  onShareAppMessage() {

  },

  /**
   * 加载存储数据
   * 从本地存储获取浏览历史数据，用于在用户页面显示历史记录数量
   */
  loadStorageData() {
    try {
      // 从本地存储获取浏览历史数据
      const browseHistory = BrowseHistoryManager.getHistory()
      
      // 更新页面数据，显示历史记录数量
      this.setData({
        browseHistory
      })
      
      console.log('浏览历史加载完成，共', browseHistory.length, '条记录')
    } catch (error) {
      // 错误处理：如果加载失败，在控制台输出错误信息
      console.error('加载浏览历史失败:', error)
    }
  },

  /**
   * 跳转到浏览历史页面
   * 当用户点击"浏览历史"菜单项时，跳转到历史页面查看详细记录
   */
  goToHistory() {
    // 使用页面跳转API，跳转到浏览历史页面
    wx.navigateTo({
      url: '/pages/history/history'
    })
  }
})