import asyncio
import time
from graph import main

INTERVAL_SECONDS = 3600  # 1 hour


async def run_hourly():
    print("Education News Agent started (fetching today's PIB news every 1 hour)...")

    while True:
        now = time.strftime("%Y-%m-%d %H:%M:%S")
        print(f"\n[{now}] Running hourly PIB check...")

        try:
            await main()
            print(f"[{time.strftime('%Y-%m-%d %H:%M:%S')}] Hourly run complete.")
        except Exception as e:
            print(f"[Error] Hourly run failed: {e}")

        print("Sleeping for 1 hour...")
        await asyncio.sleep(INTERVAL_SECONDS)


if __name__ == "__main__":
    try:
        asyncio.run(run_hourly())
    except KeyboardInterrupt:
        print("\nStopped hourly agent.")