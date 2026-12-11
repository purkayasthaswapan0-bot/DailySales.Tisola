/* Supabase browser runtime replacing Claude artifact integrations. */
(function(){
  if(!window.supabase||!window.TISOLA_SUPABASE_URL||window.TISOLA_SUPABASE_URL.indexOf("YOUR-PROJECT")>=0){
    window.tisolaBackendError="Add your Supabase URL and anon key to supabase-config.js.";
    return;
  }
  var client=window.supabase.createClient(window.TISOLA_SUPABASE_URL,window.TISOLA_SUPABASE_ANON_KEY,{auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:true}});
  window.tisolaSupabase=client;
  window.tisolaSheets={callTool:function(provider,method,args){
    var range=String(args.range||""),tab=(range.split("!")[0]||"Sheet1").replace(/^'/,"").replace(/'$/,""),cell=range.split("!")[1]||"A1";
    var start=(cell.match(/[A-Z]+(\d+)/)||[])[1]||"1",startRow=Number(start),end=(cell.match(/:(?:[A-Z]+)(\d+)/)||[])[1],endRow=end?Number(end):startRow;
    if(method==="get_values"){
      return client.from("sheet_rows").select("row_number,cells").eq("sheet_name",tab).gte("row_number",startRow).lte("row_number",endRow).order("row_number")
        .then(function(r){if(r.error)throw r.error;var rows=r.data||[],out=[];rows.forEach(function(x){out[x.row_number-startRow]=x.cells||[]});return{payload:{values:out.map(function(x){return x||[]})}}});
    }
    if(method==="update_values"){
      var values=args.values||[],rows=values.map(function(cells,i){return{sheet_name:tab,row_number:startRow+i,cells:cells,updated_at:new Date().toISOString()}});
      return client.from("sheet_rows").upsert(rows,{onConflict:"sheet_name,row_number"}).then(function(r){if(r.error)throw r.error;return{payload:{updatedRows:rows.length}}});
    }
    return Promise.reject(new Error("Unsupported Sheets-style action: "+method));
  }};
})();
